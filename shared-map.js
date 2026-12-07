
/* Reused from OFFLINE: map-inflate393.js. */
!function(e){if("object"==typeof exports&&"undefined"!=typeof module)module.exports=e();else if("function"==typeof define&&define.amd)define([],e);else{("undefined"!=typeof window?window:"undefined"!=typeof global?global:"undefined"!=typeof self?self:this).pako=e()}}(function(){return function r(o,s,f){function l(t,e){if(!s[t]){if(!o[t]){var i="function"==typeof require&&require;if(!e&&i)return i(t,!0);if(d)return d(t,!0);var n=new Error("Cannot find module '"+t+"'");throw n.code="MODULE_NOT_FOUND",n}var a=s[t]={exports:{}};o[t][0].call(a.exports,function(e){return l(o[t][1][e]||e)},a,a.exports,r,o,s,f)}return s[t].exports}for(var d="function"==typeof require&&require,e=0;e<f.length;e++)l(f[e]);return l}({1:[function(e,t,i){"use strict";var n="undefined"!=typeof Uint8Array&&"undefined"!=typeof Uint16Array&&"undefined"!=typeof Int32Array;i.assign=function(e){for(var t,i,n=Array.prototype.slice.call(arguments,1);n.length;){var a=n.shift();if(a){if("object"!=typeof a)throw new TypeError(a+"must be non-object");for(var r in a)t=a,i=r,Object.prototype.hasOwnProperty.call(t,i)&&(e[r]=a[r])}}return e},i.shrinkBuf=function(e,t){return e.length===t?e:e.subarray?e.subarray(0,t):(e.length=t,e)};var a={arraySet:function(e,t,i,n,a){if(t.subarray&&e.subarray)e.set(t.subarray(i,i+n),a);else for(var r=0;r<n;r++)e[a+r]=t[i+r]},flattenChunks:function(e){var t,i,n,a,r,o;for(t=n=0,i=e.length;t<i;t++)n+=e[t].length;for(o=new Uint8Array(n),t=a=0,i=e.length;t<i;t++)r=e[t],o.set(r,a),a+=r.length;return o}},r={arraySet:function(e,t,i,n,a){for(var r=0;r<n;r++)e[a+r]=t[i+r]},flattenChunks:function(e){return[].concat.apply([],e)}};i.setTyped=function(e){e?(i.Buf8=Uint8Array,i.Buf16=Uint16Array,i.Buf32=Int32Array,i.assign(i,a)):(i.Buf8=Array,i.Buf16=Array,i.Buf32=Array,i.assign(i,r))},i.setTyped(n)},{}],2:[function(e,t,i){"use strict";var f=e("./common"),a=!0,r=!0;try{String.fromCharCode.apply(null,[0])}catch(e){a=!1}try{String.fromCharCode.apply(null,new Uint8Array(1))}catch(e){r=!1}for(var l=new f.Buf8(256),n=0;n<256;n++)l[n]=252<=n?6:248<=n?5:240<=n?4:224<=n?3:192<=n?2:1;function d(e,t){if(t<65534&&(e.subarray&&r||!e.subarray&&a))return String.fromCharCode.apply(null,f.shrinkBuf(e,t));for(var i="",n=0;n<t;n++)i+=String.fromCharCode(e[n]);return i}l[254]=l[254]=1,i.string2buf=function(e){var t,i,n,a,r,o=e.length,s=0;for(a=0;a<o;a++)55296==(64512&(i=e.charCodeAt(a)))&&a+1<o&&56320==(64512&(n=e.charCodeAt(a+1)))&&(i=65536+(i-55296<<10)+(n-56320),a++),s+=i<128?1:i<2048?2:i<65536?3:4;for(t=new f.Buf8(s),a=r=0;r<s;a++)55296==(64512&(i=e.charCodeAt(a)))&&a+1<o&&56320==(64512&(n=e.charCodeAt(a+1)))&&(i=65536+(i-55296<<10)+(n-56320),a++),i<128?t[r++]=i:(i<2048?t[r++]=192|i>>>6:(i<65536?t[r++]=224|i>>>12:(t[r++]=240|i>>>18,t[r++]=128|i>>>12&63),t[r++]=128|i>>>6&63),t[r++]=128|63&i);return t},i.buf2binstring=function(e){return d(e,e.length)},i.binstring2buf=function(e){for(var t=new f.Buf8(e.length),i=0,n=t.length;i<n;i++)t[i]=e.charCodeAt(i);return t},i.buf2string=function(e,t){var i,n,a,r,o=t||e.length,s=new Array(2*o);for(i=n=0;i<o;)if((a=e[i++])<128)s[n++]=a;else if(4<(r=l[a]))s[n++]=65533,i+=r-1;else{for(a&=2===r?31:3===r?15:7;1<r&&i<o;)a=a<<6|63&e[i++],r--;1<r?s[n++]=65533:a<65536?s[n++]=a:(a-=65536,s[n++]=55296|a>>10&1023,s[n++]=56320|1023&a)}return d(s,n)},i.utf8border=function(e,t){var i;for((t=t||e.length)>e.length&&(t=e.length),i=t-1;0<=i&&128==(192&e[i]);)i--;return i<0?t:0===i?t:i+l[e[i]]>t?i:t}},{"./common":1}],3:[function(e,t,i){"use strict";t.exports=function(e,t,i,n){for(var a=65535&e|0,r=e>>>16&65535|0,o=0;0!==i;){for(i-=o=2e3<i?2e3:i;r=r+(a=a+t[n++]|0)|0,--o;);a%=65521,r%=65521}return a|r<<16|0}},{}],4:[function(e,t,i){"use strict";t.exports={Z_NO_FLUSH:0,Z_PARTIAL_FLUSH:1,Z_SYNC_FLUSH:2,Z_FULL_FLUSH:3,Z_FINISH:4,Z_BLOCK:5,Z_TREES:6,Z_OK:0,Z_STREAM_END:1,Z_NEED_DICT:2,Z_ERRNO:-1,Z_STREAM_ERROR:-2,Z_DATA_ERROR:-3,Z_BUF_ERROR:-5,Z_NO_COMPRESSION:0,Z_BEST_SPEED:1,Z_BEST_COMPRESSION:9,Z_DEFAULT_COMPRESSION:-1,Z_FILTERED:1,Z_HUFFMAN_ONLY:2,Z_RLE:3,Z_FIXED:4,Z_DEFAULT_STRATEGY:0,Z_BINARY:0,Z_TEXT:1,Z_UNKNOWN:2,Z_DEFLATED:8}},{}],5:[function(e,t,i){"use strict";var s=function(){for(var e,t=[],i=0;i<256;i++){e=i;for(var n=0;n<8;n++)e=1&e?3988292384^e>>>1:e>>>1;t[i]=e}return t}();t.exports=function(e,t,i,n){var a=s,r=n+i;e^=-1;for(var o=n;o<r;o++)e=e>>>8^a[255&(e^t[o])];return-1^e}},{}],6:[function(e,t,i){"use strict";t.exports=function(){this.text=0,this.time=0,this.xflags=0,this.os=0,this.extra=null,this.extra_len=0,this.name="",this.comment="",this.hcrc=0,this.done=!1}},{}],7:[function(e,t,i){"use strict";t.exports=function(e,t){var i,n,a,r,o,s,f,l,d,c,u,h,b,m,w,k,_,g,v,p,x,y,S,E,Z;i=e.state,n=e.next_in,E=e.input,a=n+(e.avail_in-5),r=e.next_out,Z=e.output,o=r-(t-e.avail_out),s=r+(e.avail_out-257),f=i.dmax,l=i.wsize,d=i.whave,c=i.wnext,u=i.window,h=i.hold,b=i.bits,m=i.lencode,w=i.distcode,k=(1<<i.lenbits)-1,_=(1<<i.distbits)-1;e:do{b<15&&(h+=E[n++]<<b,b+=8,h+=E[n++]<<b,b+=8),g=m[h&k];t:for(;;){if(h>>>=v=g>>>24,b-=v,0===(v=g>>>16&255))Z[r++]=65535&g;else{if(!(16&v)){if(0==(64&v)){g=m[(65535&g)+(h&(1<<v)-1)];continue t}if(32&v){i.mode=12;break e}e.msg="invalid literal/length code",i.mode=30;break e}p=65535&g,(v&=15)&&(b<v&&(h+=E[n++]<<b,b+=8),p+=h&(1<<v)-1,h>>>=v,b-=v),b<15&&(h+=E[n++]<<b,b+=8,h+=E[n++]<<b,b+=8),g=w[h&_];i:for(;;){if(h>>>=v=g>>>24,b-=v,!(16&(v=g>>>16&255))){if(0==(64&v)){g=w[(65535&g)+(h&(1<<v)-1)];continue i}e.msg="invalid distance code",i.mode=30;break e}if(x=65535&g,b<(v&=15)&&(h+=E[n++]<<b,(b+=8)<v&&(h+=E[n++]<<b,b+=8)),f<(x+=h&(1<<v)-1)){e.msg="invalid distance too far back",i.mode=30;break e}if(h>>>=v,b-=v,(v=r-o)<x){if(d<(v=x-v)&&i.sane){e.msg="invalid distance too far back",i.mode=30;break e}if(S=u,(y=0)===c){if(y+=l-v,v<p){for(p-=v;Z[r++]=u[y++],--v;);y=r-x,S=Z}}else if(c<v){if(y+=l+c-v,(v-=c)<p){for(p-=v;Z[r++]=u[y++],--v;);if(y=0,c<p){for(p-=v=c;Z[r++]=u[y++],--v;);y=r-x,S=Z}}}else if(y+=c-v,v<p){for(p-=v;Z[r++]=u[y++],--v;);y=r-x,S=Z}for(;2<p;)Z[r++]=S[y++],Z[r++]=S[y++],Z[r++]=S[y++],p-=3;p&&(Z[r++]=S[y++],1<p&&(Z[r++]=S[y++]))}else{for(y=r-x;Z[r++]=Z[y++],Z[r++]=Z[y++],Z[r++]=Z[y++],2<(p-=3););p&&(Z[r++]=Z[y++],1<p&&(Z[r++]=Z[y++]))}break}}break}}while(n<a&&r<s);n-=p=b>>3,h&=(1<<(b-=p<<3))-1,e.next_in=n,e.next_out=r,e.avail_in=n<a?a-n+5:5-(n-a),e.avail_out=r<s?s-r+257:257-(r-s),i.hold=h,i.bits=b}},{}],8:[function(e,t,i){"use strict";var z=e("../utils/common"),R=e("./adler32"),N=e("./crc32"),O=e("./inffast"),C=e("./inftrees"),I=1,D=2,T=0,U=-2,F=1,n=852,a=592;function L(e){return(e>>>24&255)+(e>>>8&65280)+((65280&e)<<8)+((255&e)<<24)}function r(){this.mode=0,this.last=!1,this.wrap=0,this.havedict=!1,this.flags=0,this.dmax=0,this.check=0,this.total=0,this.head=null,this.wbits=0,this.wsize=0,this.whave=0,this.wnext=0,this.window=null,this.hold=0,this.bits=0,this.length=0,this.offset=0,this.extra=0,this.lencode=null,this.distcode=null,this.lenbits=0,this.distbits=0,this.ncode=0,this.nlen=0,this.ndist=0,this.have=0,this.next=null,this.lens=new z.Buf16(320),this.work=new z.Buf16(288),this.lendyn=null,this.distdyn=null,this.sane=0,this.back=0,this.was=0}function o(e){var t;return e&&e.state?(t=e.state,e.total_in=e.total_out=t.total=0,e.msg="",t.wrap&&(e.adler=1&t.wrap),t.mode=F,t.last=0,t.havedict=0,t.dmax=32768,t.head=null,t.hold=0,t.bits=0,t.lencode=t.lendyn=new z.Buf32(n),t.distcode=t.distdyn=new z.Buf32(a),t.sane=1,t.back=-1,T):U}function s(e){var t;return e&&e.state?((t=e.state).wsize=0,t.whave=0,t.wnext=0,o(e)):U}function f(e,t){var i,n;return e&&e.state?(n=e.state,t<0?(i=0,t=-t):(i=1+(t>>4),t<48&&(t&=15)),t&&(t<8||15<t)?U:(null!==n.window&&n.wbits!==t&&(n.window=null),n.wrap=i,n.wbits=t,s(e))):U}function l(e,t){var i,n;return e?(n=new r,(e.state=n).window=null,(i=f(e,t))!==T&&(e.state=null),i):U}var d,c,u=!0;function H(e){if(u){var t;for(d=new z.Buf32(512),c=new z.Buf32(32),t=0;t<144;)e.lens[t++]=8;for(;t<256;)e.lens[t++]=9;for(;t<280;)e.lens[t++]=7;for(;t<288;)e.lens[t++]=8;for(C(I,e.lens,0,288,d,0,e.work,{bits:9}),t=0;t<32;)e.lens[t++]=5;C(D,e.lens,0,32,c,0,e.work,{bits:5}),u=!1}e.lencode=d,e.lenbits=9,e.distcode=c,e.distbits=5}function j(e,t,i,n){var a,r=e.state;return null===r.window&&(r.wsize=1<<r.wbits,r.wnext=0,r.whave=0,r.window=new z.Buf8(r.wsize)),n>=r.wsize?(z.arraySet(r.window,t,i-r.wsize,r.wsize,0),r.wnext=0,r.whave=r.wsize):(n<(a=r.wsize-r.wnext)&&(a=n),z.arraySet(r.window,t,i-n,a,r.wnext),(n-=a)?(z.arraySet(r.window,t,i-n,n,0),r.wnext=n,r.whave=r.wsize):(r.wnext+=a,r.wnext===r.wsize&&(r.wnext=0),r.whave<r.wsize&&(r.whave+=a))),0}i.inflateReset=s,i.inflateReset2=f,i.inflateResetKeep=o,i.inflateInit=function(e){return l(e,15)},i.inflateInit2=l,i.inflate=function(e,t){var i,n,a,r,o,s,f,l,d,c,u,h,b,m,w,k,_,g,v,p,x,y,S,E,Z=0,B=new z.Buf8(4),A=[16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15];if(!e||!e.state||!e.output||!e.input&&0!==e.avail_in)return U;12===(i=e.state).mode&&(i.mode=13),o=e.next_out,a=e.output,f=e.avail_out,r=e.next_in,n=e.input,s=e.avail_in,l=i.hold,d=i.bits,c=s,u=f,y=T;e:for(;;)switch(i.mode){case F:if(0===i.wrap){i.mode=13;break}for(;d<16;){if(0===s)break e;s--,l+=n[r++]<<d,d+=8}if(2&i.wrap&&35615===l){B[i.check=0]=255&l,B[1]=l>>>8&255,i.check=N(i.check,B,2,0),d=l=0,i.mode=2;break}if(i.flags=0,i.head&&(i.head.done=!1),!(1&i.wrap)||(((255&l)<<8)+(l>>8))%31){e.msg="incorrect header check",i.mode=30;break}if(8!=(15&l)){e.msg="unknown compression method",i.mode=30;break}if(d-=4,x=8+(15&(l>>>=4)),0===i.wbits)i.wbits=x;else if(x>i.wbits){e.msg="invalid window size",i.mode=30;break}i.dmax=1<<x,e.adler=i.check=1,i.mode=512&l?10:12,d=l=0;break;case 2:for(;d<16;){if(0===s)break e;s--,l+=n[r++]<<d,d+=8}if(i.flags=l,8!=(255&i.flags)){e.msg="unknown compression method",i.mode=30;break}if(57344&i.flags){e.msg="unknown header flags set",i.mode=30;break}i.head&&(i.head.text=l>>8&1),512&i.flags&&(B[0]=255&l,B[1]=l>>>8&255,i.check=N(i.check,B,2,0)),d=l=0,i.mode=3;case 3:for(;d<32;){if(0===s)break e;s--,l+=n[r++]<<d,d+=8}i.head&&(i.head.time=l),512&i.flags&&(B[0]=255&l,B[1]=l>>>8&255,B[2]=l>>>16&255,B[3]=l>>>24&255,i.check=N(i.check,B,4,0)),d=l=0,i.mode=4;case 4:for(;d<16;){if(0===s)break e;s--,l+=n[r++]<<d,d+=8}i.head&&(i.head.xflags=255&l,i.head.os=l>>8),512&i.flags&&(B[0]=255&l,B[1]=l>>>8&255,i.check=N(i.check,B,2,0)),d=l=0,i.mode=5;case 5:if(1024&i.flags){for(;d<16;){if(0===s)break e;s--,l+=n[r++]<<d,d+=8}i.length=l,i.head&&(i.head.extra_len=l),512&i.flags&&(B[0]=255&l,B[1]=l>>>8&255,i.check=N(i.check,B,2,0)),d=l=0}else i.head&&(i.head.extra=null);i.mode=6;case 6:if(1024&i.flags&&(s<(h=i.length)&&(h=s),h&&(i.head&&(x=i.head.extra_len-i.length,i.head.extra||(i.head.extra=new Array(i.head.extra_len)),z.arraySet(i.head.extra,n,r,h,x)),512&i.flags&&(i.check=N(i.check,n,h,r)),s-=h,r+=h,i.length-=h),i.length))break e;i.length=0,i.mode=7;case 7:if(2048&i.flags){if(0===s)break e;for(h=0;x=n[r+h++],i.head&&x&&i.length<65536&&(i.head.name+=String.fromCharCode(x)),x&&h<s;);if(512&i.flags&&(i.check=N(i.check,n,h,r)),s-=h,r+=h,x)break e}else i.head&&(i.head.name=null);i.length=0,i.mode=8;case 8:if(4096&i.flags){if(0===s)break e;for(h=0;x=n[r+h++],i.head&&x&&i.length<65536&&(i.head.comment+=String.fromCharCode(x)),x&&h<s;);if(512&i.flags&&(i.check=N(i.check,n,h,r)),s-=h,r+=h,x)break e}else i.head&&(i.head.comment=null);i.mode=9;case 9:if(512&i.flags){for(;d<16;){if(0===s)break e;s--,l+=n[r++]<<d,d+=8}if(l!==(65535&i.check)){e.msg="header crc mismatch",i.mode=30;break}d=l=0}i.head&&(i.head.hcrc=i.flags>>9&1,i.head.done=!0),e.adler=i.check=0,i.mode=12;break;case 10:for(;d<32;){if(0===s)break e;s--,l+=n[r++]<<d,d+=8}e.adler=i.check=L(l),d=l=0,i.mode=11;case 11:if(0===i.havedict)return e.next_out=o,e.avail_out=f,e.next_in=r,e.avail_in=s,i.hold=l,i.bits=d,2;e.adler=i.check=1,i.mode=12;case 12:if(5===t||6===t)break e;case 13:if(i.last){l>>>=7&d,d-=7&d,i.mode=27;break}for(;d<3;){if(0===s)break e;s--,l+=n[r++]<<d,d+=8}switch(i.last=1&l,d-=1,3&(l>>>=1)){case 0:i.mode=14;break;case 1:if(H(i),i.mode=20,6!==t)break;l>>>=2,d-=2;break e;case 2:i.mode=17;break;case 3:e.msg="invalid block type",i.mode=30}l>>>=2,d-=2;break;case 14:for(l>>>=7&d,d-=7&d;d<32;){if(0===s)break e;s--,l+=n[r++]<<d,d+=8}if((65535&l)!=(l>>>16^65535)){e.msg="invalid stored block lengths",i.mode=30;break}if(i.length=65535&l,d=l=0,i.mode=15,6===t)break e;case 15:i.mode=16;case 16:if(h=i.length){if(s<h&&(h=s),f<h&&(h=f),0===h)break e;z.arraySet(a,n,r,h,o),s-=h,r+=h,f-=h,o+=h,i.length-=h;break}i.mode=12;break;case 17:for(;d<14;){if(0===s)break e;s--,l+=n[r++]<<d,d+=8}if(i.nlen=257+(31&l),l>>>=5,d-=5,i.ndist=1+(31&l),l>>>=5,d-=5,i.ncode=4+(15&l),l>>>=4,d-=4,286<i.nlen||30<i.ndist){e.msg="too many length or distance symbols",i.mode=30;break}i.have=0,i.mode=18;case 18:for(;i.have<i.ncode;){for(;d<3;){if(0===s)break e;s--,l+=n[r++]<<d,d+=8}i.lens[A[i.have++]]=7&l,l>>>=3,d-=3}for(;i.have<19;)i.lens[A[i.have++]]=0;if(i.lencode=i.lendyn,i.lenbits=7,S={bits:i.lenbits},y=C(0,i.lens,0,19,i.lencode,0,i.work,S),i.lenbits=S.bits,y){e.msg="invalid code lengths set",i.mode=30;break}i.have=0,i.mode=19;case 19:for(;i.have<i.nlen+i.ndist;){for(;k=(Z=i.lencode[l&(1<<i.lenbits)-1])>>>16&255,_=65535&Z,!((w=Z>>>24)<=d);){if(0===s)break e;s--,l+=n[r++]<<d,d+=8}if(_<16)l>>>=w,d-=w,i.lens[i.have++]=_;else{if(16===_){for(E=w+2;d<E;){if(0===s)break e;s--,l+=n[r++]<<d,d+=8}if(l>>>=w,d-=w,0===i.have){e.msg="invalid bit length repeat",i.mode=30;break}x=i.lens[i.have-1],h=3+(3&l),l>>>=2,d-=2}else if(17===_){for(E=w+3;d<E;){if(0===s)break e;s--,l+=n[r++]<<d,d+=8}d-=w,x=0,h=3+(7&(l>>>=w)),l>>>=3,d-=3}else{for(E=w+7;d<E;){if(0===s)break e;s--,l+=n[r++]<<d,d+=8}d-=w,x=0,h=11+(127&(l>>>=w)),l>>>=7,d-=7}if(i.have+h>i.nlen+i.ndist){e.msg="invalid bit length repeat",i.mode=30;break}for(;h--;)i.lens[i.have++]=x}}if(30===i.mode)break;if(0===i.lens[256]){e.msg="invalid code -- missing end-of-block",i.mode=30;break}if(i.lenbits=9,S={bits:i.lenbits},y=C(I,i.lens,0,i.nlen,i.lencode,0,i.work,S),i.lenbits=S.bits,y){e.msg="invalid literal/lengths set",i.mode=30;break}if(i.distbits=6,i.distcode=i.distdyn,S={bits:i.distbits},y=C(D,i.lens,i.nlen,i.ndist,i.distcode,0,i.work,S),i.distbits=S.bits,y){e.msg="invalid distances set",i.mode=30;break}if(i.mode=20,6===t)break e;case 20:i.mode=21;case 21:if(6<=s&&258<=f){e.next_out=o,e.avail_out=f,e.next_in=r,e.avail_in=s,i.hold=l,i.bits=d,O(e,u),o=e.next_out,a=e.output,f=e.avail_out,r=e.next_in,n=e.input,s=e.avail_in,l=i.hold,d=i.bits,12===i.mode&&(i.back=-1);break}for(i.back=0;k=(Z=i.lencode[l&(1<<i.lenbits)-1])>>>16&255,_=65535&Z,!((w=Z>>>24)<=d);){if(0===s)break e;s--,l+=n[r++]<<d,d+=8}if(k&&0==(240&k)){for(g=w,v=k,p=_;k=(Z=i.lencode[p+((l&(1<<g+v)-1)>>g)])>>>16&255,_=65535&Z,!(g+(w=Z>>>24)<=d);){if(0===s)break e;s--,l+=n[r++]<<d,d+=8}l>>>=g,d-=g,i.back+=g}if(l>>>=w,d-=w,i.back+=w,i.length=_,0===k){i.mode=26;break}if(32&k){i.back=-1,i.mode=12;break}if(64&k){e.msg="invalid literal/length code",i.mode=30;break}i.extra=15&k,i.mode=22;case 22:if(i.extra){for(E=i.extra;d<E;){if(0===s)break e;s--,l+=n[r++]<<d,d+=8}i.length+=l&(1<<i.extra)-1,l>>>=i.extra,d-=i.extra,i.back+=i.extra}i.was=i.length,i.mode=23;case 23:for(;k=(Z=i.distcode[l&(1<<i.distbits)-1])>>>16&255,_=65535&Z,!((w=Z>>>24)<=d);){if(0===s)break e;s--,l+=n[r++]<<d,d+=8}if(0==(240&k)){for(g=w,v=k,p=_;k=(Z=i.distcode[p+((l&(1<<g+v)-1)>>g)])>>>16&255,_=65535&Z,!(g+(w=Z>>>24)<=d);){if(0===s)break e;s--,l+=n[r++]<<d,d+=8}l>>>=g,d-=g,i.back+=g}if(l>>>=w,d-=w,i.back+=w,64&k){e.msg="invalid distance code",i.mode=30;break}i.offset=_,i.extra=15&k,i.mode=24;case 24:if(i.extra){for(E=i.extra;d<E;){if(0===s)break e;s--,l+=n[r++]<<d,d+=8}i.offset+=l&(1<<i.extra)-1,l>>>=i.extra,d-=i.extra,i.back+=i.extra}if(i.offset>i.dmax){e.msg="invalid distance too far back",i.mode=30;break}i.mode=25;case 25:if(0===f)break e;if(h=u-f,i.offset>h){if((h=i.offset-h)>i.whave&&i.sane){e.msg="invalid distance too far back",i.mode=30;break}h>i.wnext?(h-=i.wnext,b=i.wsize-h):b=i.wnext-h,h>i.length&&(h=i.length),m=i.window}else m=a,b=o-i.offset,h=i.length;for(f<h&&(h=f),f-=h,i.length-=h;a[o++]=m[b++],--h;);0===i.length&&(i.mode=21);break;case 26:if(0===f)break e;a[o++]=i.length,f--,i.mode=21;break;case 27:if(i.wrap){for(;d<32;){if(0===s)break e;s--,l|=n[r++]<<d,d+=8}if(u-=f,e.total_out+=u,i.total+=u,u&&(e.adler=i.check=i.flags?N(i.check,a,u,o-u):R(i.check,a,u,o-u)),u=f,(i.flags?l:L(l))!==i.check){e.msg="incorrect data check",i.mode=30;break}d=l=0}i.mode=28;case 28:if(i.wrap&&i.flags){for(;d<32;){if(0===s)break e;s--,l+=n[r++]<<d,d+=8}if(l!==(4294967295&i.total)){e.msg="incorrect length check",i.mode=30;break}d=l=0}i.mode=29;case 29:y=1;break e;case 30:y=-3;break e;case 31:return-4;case 32:default:return U}return e.next_out=o,e.avail_out=f,e.next_in=r,e.avail_in=s,i.hold=l,i.bits=d,(i.wsize||u!==e.avail_out&&i.mode<30&&(i.mode<27||4!==t))&&j(e,e.output,e.next_out,u-e.avail_out)?(i.mode=31,-4):(c-=e.avail_in,u-=e.avail_out,e.total_in+=c,e.total_out+=u,i.total+=u,i.wrap&&u&&(e.adler=i.check=i.flags?N(i.check,a,u,e.next_out-u):R(i.check,a,u,e.next_out-u)),e.data_type=i.bits+(i.last?64:0)+(12===i.mode?128:0)+(20===i.mode||15===i.mode?256:0),(0===c&&0===u||4===t)&&y===T&&(y=-5),y)},i.inflateEnd=function(e){if(!e||!e.state)return U;var t=e.state;return t.window&&(t.window=null),e.state=null,T},i.inflateGetHeader=function(e,t){var i;return e&&e.state?0==(2&(i=e.state).wrap)?U:((i.head=t).done=!1,T):U},i.inflateSetDictionary=function(e,t){var i,n=t.length;return e&&e.state?0!==(i=e.state).wrap&&11!==i.mode?U:11===i.mode&&R(1,t,n,0)!==i.check?-3:j(e,t,n,n)?(i.mode=31,-4):(i.havedict=1,T):U},i.inflateInfo="pako inflate (from Nodeca project)"},{"../utils/common":1,"./adler32":3,"./crc32":5,"./inffast":7,"./inftrees":9}],9:[function(e,t,i){"use strict";var I=e("../utils/common"),D=[3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258,0,0],T=[16,16,16,16,16,16,16,16,17,17,17,17,18,18,18,18,19,19,19,19,20,20,20,20,21,21,21,21,16,72,78],U=[1,2,3,4,5,7,9,13,17,25,33,49,65,97,129,193,257,385,513,769,1025,1537,2049,3073,4097,6145,8193,12289,16385,24577,0,0],F=[16,16,16,16,17,17,18,18,19,19,20,20,21,21,22,22,23,23,24,24,25,25,26,26,27,27,28,28,29,29,64,64];t.exports=function(e,t,i,n,a,r,o,s){var f,l,d,c,u,h,b,m,w,k=s.bits,_=0,g=0,v=0,p=0,x=0,y=0,S=0,E=0,Z=0,B=0,A=null,z=0,R=new I.Buf16(16),N=new I.Buf16(16),O=null,C=0;for(_=0;_<=15;_++)R[_]=0;for(g=0;g<n;g++)R[t[i+g]]++;for(x=k,p=15;1<=p&&0===R[p];p--);if(p<x&&(x=p),0===p)return a[r++]=20971520,a[r++]=20971520,s.bits=1,0;for(v=1;v<p&&0===R[v];v++);for(x<v&&(x=v),_=E=1;_<=15;_++)if(E<<=1,(E-=R[_])<0)return-1;if(0<E&&(0===e||1!==p))return-1;for(N[1]=0,_=1;_<15;_++)N[_+1]=N[_]+R[_];for(g=0;g<n;g++)0!==t[i+g]&&(o[N[t[i+g]]++]=g);if(0===e?(A=O=o,h=19):1===e?(A=D,z-=257,O=T,C-=257,h=256):(A=U,O=F,h=-1),_=v,u=r,S=g=B=0,d=-1,c=(Z=1<<(y=x))-1,1===e&&852<Z||2===e&&592<Z)return 1;for(;;){for(b=_-S,o[g]<h?(m=0,w=o[g]):o[g]>h?(m=O[C+o[g]],w=A[z+o[g]]):(m=96,w=0),f=1<<_-S,v=l=1<<y;a[u+(B>>S)+(l-=f)]=b<<24|m<<16|w|0,0!==l;);for(f=1<<_-1;B&f;)f>>=1;if(0!==f?(B&=f-1,B+=f):B=0,g++,0==--R[_]){if(_===p)break;_=t[i+o[g]]}if(x<_&&(B&c)!==d){for(0===S&&(S=x),u+=v,E=1<<(y=_-S);y+S<p&&!((E-=R[y+S])<=0);)y++,E<<=1;if(Z+=1<<y,1===e&&852<Z||2===e&&592<Z)return 1;a[d=B&c]=x<<24|y<<16|u-r|0}}return 0!==B&&(a[u+B]=_-S<<24|64<<16|0),s.bits=x,0}},{"../utils/common":1}],10:[function(e,t,i){"use strict";t.exports={2:"need dictionary",1:"stream end",0:"","-1":"file error","-2":"stream error","-3":"data error","-4":"insufficient memory","-5":"buffer error","-6":"incompatible version"}},{}],11:[function(e,t,i){"use strict";t.exports=function(){this.input=null,this.next_in=0,this.avail_in=0,this.total_in=0,this.output=null,this.next_out=0,this.avail_out=0,this.total_out=0,this.msg="",this.state=null,this.data_type=2,this.adler=0}},{}],"/lib/inflate.js":[function(e,t,i){"use strict";var c=e("./zlib/inflate"),u=e("./utils/common"),h=e("./utils/strings"),b=e("./zlib/constants"),n=e("./zlib/messages"),a=e("./zlib/zstream"),r=e("./zlib/gzheader"),m=Object.prototype.toString;function o(e){if(!(this instanceof o))return new o(e);this.options=u.assign({chunkSize:16384,windowBits:0,to:""},e||{});var t=this.options;t.raw&&0<=t.windowBits&&t.windowBits<16&&(t.windowBits=-t.windowBits,0===t.windowBits&&(t.windowBits=-15)),!(0<=t.windowBits&&t.windowBits<16)||e&&e.windowBits||(t.windowBits+=32),15<t.windowBits&&t.windowBits<48&&0==(15&t.windowBits)&&(t.windowBits|=15),this.err=0,this.msg="",this.ended=!1,this.chunks=[],this.strm=new a,this.strm.avail_out=0;var i=c.inflateInit2(this.strm,t.windowBits);if(i!==b.Z_OK)throw new Error(n[i]);if(this.header=new r,c.inflateGetHeader(this.strm,this.header),t.dictionary&&("string"==typeof t.dictionary?t.dictionary=h.string2buf(t.dictionary):"[object ArrayBuffer]"===m.call(t.dictionary)&&(t.dictionary=new Uint8Array(t.dictionary)),t.raw&&(i=c.inflateSetDictionary(this.strm,t.dictionary))!==b.Z_OK))throw new Error(n[i])}function s(e,t){var i=new o(t);if(i.push(e,!0),i.err)throw i.msg||n[i.err];return i.result}o.prototype.push=function(e,t){var i,n,a,r,o,s=this.strm,f=this.options.chunkSize,l=this.options.dictionary,d=!1;if(this.ended)return!1;n=t===~~t?t:!0===t?b.Z_FINISH:b.Z_NO_FLUSH,"string"==typeof e?s.input=h.binstring2buf(e):"[object ArrayBuffer]"===m.call(e)?s.input=new Uint8Array(e):s.input=e,s.next_in=0,s.avail_in=s.input.length;do{if(0===s.avail_out&&(s.output=new u.Buf8(f),s.next_out=0,s.avail_out=f),(i=c.inflate(s,b.Z_NO_FLUSH))===b.Z_NEED_DICT&&l&&(i=c.inflateSetDictionary(this.strm,l)),i===b.Z_BUF_ERROR&&!0===d&&(i=b.Z_OK,d=!1),i!==b.Z_STREAM_END&&i!==b.Z_OK)return this.onEnd(i),!(this.ended=!0);s.next_out&&(0!==s.avail_out&&i!==b.Z_STREAM_END&&(0!==s.avail_in||n!==b.Z_FINISH&&n!==b.Z_SYNC_FLUSH)||("string"===this.options.to?(a=h.utf8border(s.output,s.next_out),r=s.next_out-a,o=h.buf2string(s.output,a),s.next_out=r,s.avail_out=f-r,r&&u.arraySet(s.output,s.output,a,r,0),this.onData(o)):this.onData(u.shrinkBuf(s.output,s.next_out)))),0===s.avail_in&&0===s.avail_out&&(d=!0)}while((0<s.avail_in||0===s.avail_out)&&i!==b.Z_STREAM_END);return i===b.Z_STREAM_END&&(n=b.Z_FINISH),n===b.Z_FINISH?(i=c.inflateEnd(this.strm),this.onEnd(i),this.ended=!0,i===b.Z_OK):n!==b.Z_SYNC_FLUSH||(this.onEnd(b.Z_OK),!(s.avail_out=0))},o.prototype.onData=function(e){this.chunks.push(e)},o.prototype.onEnd=function(e){e===b.Z_OK&&("string"===this.options.to?this.result=this.chunks.join(""):this.result=u.flattenChunks(this.chunks)),this.chunks=[],this.err=e,this.msg=this.strm.msg},i.Inflate=o,i.inflate=s,i.inflateRaw=function(e,t){return(t=t||{}).raw=!0,s(e,t)},i.ungzip=s},{"./utils/common":1,"./utils/strings":2,"./zlib/constants":4,"./zlib/gzheader":6,"./zlib/inflate":8,"./zlib/messages":10,"./zlib/zstream":11}]},{},[])("/lib/inflate.js")});


/* Reused from OFFLINE: map-tile-schema.js. */
/* Offline vector tile schema adapters. Never invent geometry or access tags. */
(()=>{'use strict';
const types=(meta)=>new Set((Array.isArray(meta?.vector_layers)?meta.vector_layers:[]).map(x=>x.id));
function identify(meta){
 const n=types(meta);
 if(n.has('transportation')&&n.has('building')&&n.has('place'))return 'openmaptiles';
 if(n.has('roads')&&n.has('buildings')&&n.has('places'))return 'protomaps';
 if(!n.size||n.has('streets')||n.has('pois')||n.has('public_transport'))return 'shortbread';
 throw Error('対応していないベクトル地図形式です');
}
const rail=new Set(['rail','railway','transit','subway','tram','light_rail','monorail','narrow_gauge','funicular','disused','preserved']);
const roads=new Set(['motorway','trunk','primary','secondary','tertiary','residential','service','unclassified','road','path','footway','steps','track','pedestrian','cycleway','bridleway','living_street','minor','major','highway','raceway','corridor','sidewalk','crossing']);
function road(p){
 const k=String(p.kind||p.class||''),d=String(p.kind_detail||p.subclass||''),base=d.replace(/_link$/,'');
 if(rail.has(k)||rail.has(d))return {...p,kind:rail.has(d)?d:'rail',rail:true};
 if(k==='ferry'||d==='ferry')return {...p,kind:'ferry'};
 if(k==='aerialway'||d==='aerialway')return {...p,kind:'aerialway'};
 const actual=roads.has(base)?d:roads.has(k.replace(/_link$/,''))?k:'';
 if(!actual)return null;
 return {...p,kind:actual,tunnel:p.tunnel===true||p.tunnel==='yes'||p.brunnel==='tunnel'};
}
function normalize(features,schema){
 if(schema==='shortbread')return features;
 const out=[];
 function push(f,layer,props){out.push({...f,layer,props})}
 for(const f of features){
  const l=f.layer,t=f.type,p={...f.props};
  if(!p.kind&&p.class)p.kind=p.class;
  if(!p['name:ja']&&typeof p.name_ja==='string')p['name:ja']=p.name_ja;
  if(l==='roads'||l==='transportation'){
   const r=road(p);if(r&&t===2)push(f,r.kind==='ferry'?'ferries':r.kind==='aerialway'?'aerialways':'streets',r);
   else if(r&&t===3&&['pedestrian','footway','path'].includes(r.kind))push(f,'street_polygons',r);
   continue
  }
  if(l==='transportation_name'){if(t===1||t===2)push(f,'street_labels',p);continue}
  if(l==='building'||l==='buildings'){
   if(t===3)push(f,'buildings',p);
   else if(t===1&&(p.kind==='address'||p.addr_housenumber)){p.housenumber=p.housenumber||p.addr_housenumber;push(f,'addresses',p)}
   continue
  }
  if(l==='water'){if(t===3)push(f,p.kind==='ocean'?'ocean':'water_polygons',p);else if(t===2)push(f,'water_lines',p);else if(t===1)push(f,'water_labels',p);continue}
  if(l==='waterway'){if(t===2)push(f,'water_lines',p);continue}
  if(l==='water_name'){if(t===1||t===2)push(f,'water_labels',p);continue}
  if(l==='earth'){if(t===3)push(f,'land',p);continue}
  if(['landcover','landuse','natural','park'].includes(l)){if(t===3)push(f,l==='landcover'?'landcover':'landuse',p);continue}
  if(l==='boundary'||l==='boundaries'){if(t===2)push(f,'boundaries',p);continue}
  if(l==='place'||l==='places'){if(t===1)push(f,'place_labels',p);continue}
  if(l==='poi'||l==='pois'||l==='aerodrome_label'||l==='mountain_peak'||l==='physical_point'){if(t===1){if(p.kind==='shop'&&p.subclass)p.shop=p.subclass;if(p.subclass&&!p.kind_detail)p.kind_detail=p.subclass;if(p.kind_detail&&p.kind==='shop')p.kind=p.kind_detail;if(p.subclass&&['amenity','tourism','historic','railway','leisure'].includes(p.kind))p[p.kind]=p.subclass;push(f,'pois',p)}continue}
  if(l==='housenumber'&&t===1){push(f,'addresses',p);continue}
 }
 return out
}
const api={identify,normalize};
if(typeof module!=='undefined'&&module.exports)module.exports=api;
if(typeof window!=='undefined')window.OFFLINE_TILE_SCHEMA=api;
})();


/* Reused from OFFLINE: map-quality394.js. */
/* Local search, metadata and geodesic utilities. No network access. */
(()=>{'use strict';
const cats={supermarket:'スーパー',convenience:'コンビニ',department_store:'百貨店',mall:'商業施設',chemist:'ドラッグストア',bakery:'パン屋',books:'書店',clothes:'衣料品店',electronics:'電器店',greengrocer:'青果店',butcher:'精肉店',hairdresser:'理美容店',restaurant:'飲食店',fast_food:'飲食店',food_court:'飲食店',cafe:'カフェ',pub:'飲食店',bar:'飲食店',hospital:'病院',clinic:'診療所',doctors:'診療所',dentist:'歯科',pharmacy:'薬局',school:'学校',university:'大学',toilets:'トイレ',bank:'銀行',atm:'ATM',fuel:'ガソリンスタンド',police:'警察',fire_station:'消防署',post_office:'郵便局',post_box:'郵便ポスト',library:'図書館',parking:'駐車場',bicycle_parking:'駐輪場',drinking_water:'飲料水',shelter:'屋根付き休憩所',museum:'博物館',gallery:'美術館',hotel:'ホテル',hostel:'宿泊施設',guest_house:'宿泊施設',attraction:'観光施設',information:'案内所',viewpoint:'展望地点',park:'公園',playground:'遊び場',sports_centre:'スポーツ施設',castle:'城',ruins:'遺跡',monument:'記念碑',memorial:'記念碑',station:'駅',halt:'駅',tram_stop:'停留所',bus_stop:'バス停',bus_station:'バスターミナル',subway_entrance:'地下鉄入口',ferry_terminal:'フェリー乗り場',aerodrome:'空港',aerialway_station:'索道駅',defibrillator:'AED'};
function category(p){for(const k of ['shop','amenity','tourism','leisure','historic','emergency','railway','public_transport','highway','kind']){if(p[k]&&cats[p[k]])return cats[p[k]]}return p.shop?'店舗':p.tourism?'観光施設':p.historic?'史跡':'施設'}
const text=v=>typeof v==='string'?v.trim().slice(0,200):'';
function key(s){return String(s??'').normalize('NFKC').toLowerCase().replace(/[\u30a1-\u30f6]/g,c=>String.fromCharCode(c.charCodeAt(0)-0x60)).replace(/[\s・･‐‑−–—-]/g,'')}
function loose(s){return key(s).replace(/ー/g,'')}
const synonyms={'飲食店':['カフェ','レストラン','ファストフード','restaurant','fast_food','cafe','food_court','pub','bar'],'薬局':['ドラッグストア','chemist','pharmacy'],'病院':['診療所','歯科','hospital','clinic','doctors','dentist'],'駅':['地下鉄入口','停留所','station','halt','tram_stop'],'買い物':['スーパー','コンビニ','百貨店','商業施設','店舗','ドラッグストア'],'城':['城','城跡','castle']};
function matches(q,query){const words=String(query||'').normalize('NFKC').trim().split(/\s+/).filter(Boolean);if(!words.length)return 0;const n=key(q.name),all=key([q.name,q.kind,...(q.aliases||[])].join(' ')),l=loose(all);let rank=0;for(const w of words){const k=key(w),alias=synonyms[w]||[];if(!k)return null;if(n===k&&!q.unnamed)rank+=0;else if(n.startsWith(k)&&!q.unnamed)rank+=1;else if(all.includes(k))rank+=2;else if(alias.some(a=>key(q.kind)===key(a)||(q.aliases||[]).some(b=>key(a)===key(b))))rank+=3;else if(loose(k).length>=3&&l.includes(loose(k)))rank+=4;else return null}return rank}
function details(p){if(text(p['addr:full']))return text(p['addr:full']);return [p['addr:postcode'],p['addr:province'],p['addr:state'],p['addr:city'],p['addr:suburb'],p['addr:quarter'],p['addr:neighbourhood'],p['addr:street'],p.housenumber,p['addr:housenumber'],p.housename,p['addr:housename']].map(text).filter(Boolean).filter((x,i,a)=>a.indexOf(x)===i).join(' ')}
function place(p,kind,allowUnnamed=false){const name=text(p['name:ja']||p.name_ja||p.name),address=details(p),cat=kind||category(p);if(!name&&!address&&!allowUnnamed)return null;return {name:name||address||cat+'（名称未収録）',kind:cat,unnamed:!name,aliases:[p.name,p['name:ja'],p.name_ja,p.ref,p.brand,p.cuisine,p.iata,p.shop,p.amenity,p.tourism,p.leisure,p.historic,p.emergency,p.highway,p.kind,address].map(text).filter(Boolean),address}}
function coordinate(s){const m=/^\s*([+-]?\d{1,3}(?:\.\d+)?)\s*[,，、]\s*([+-]?\d{1,3}(?:\.\d+)?)\s*$/.exec(String(s).normalize('NFKC'));if(!m)return null;const lat=Number(m[1]),lon=Number(m[2]);return Math.abs(lat)<=85.05112878&&Math.abs(lon)<=180?[lon,lat]:null}
function bearing(a,b){const r=Math.PI/180,l=(b[0]-a[0])*r,x=Math.sin(l)*Math.cos(b[1]*r),y=Math.cos(a[1]*r)*Math.sin(b[1]*r)-Math.sin(a[1]*r)*Math.cos(b[1]*r)*Math.cos(l);return (Math.atan2(x,y)/r+360)%360}
function distance(a,b){const r=Math.PI/180,d=(b[1]-a[1])*r,l=(b[0]-a[0])*r,h=Math.sin(d/2)**2+Math.cos(a[1]*r)*Math.cos(b[1]*r)*Math.sin(l/2)**2;return 12742017.6*Math.asin(Math.sqrt(Math.max(0,Math.min(1,h))))}
function direction(a,b){if(distance(a,b)<1)return '同地点';return ['北','北東','東','南東','南','南西','西','北西'][Math.round(bearing(a,b)/45)%8]}
function total(points){let m=0;for(let i=1;i<points.length;i++)m+=distance(points[i-1],points[i]);return m}
function resultKey(q){return key(q.name)+'|'+key(q.kind)+'|'+q.p.map(n=>n.toFixed(5)).join(',')+(q.national==='stations'?'|'+key(q.details):'')}
function rank(list,query,p,radius,sort='match',limit=100){const seen=new Set(),all=[];for(const q of list){if(!q||!Array.isArray(q.p)||q.p.length!==2||!q.p.every(Number.isFinite)||Math.abs(q.p[0])>180||Math.abs(q.p[1])>85.052||!q.name)continue;const d=distance(p,q.p),match=matches(q,query);if(d>radius||match===null)continue;all.push({...q,d,match})}all.sort((a,b)=>(sort==='distance'?a.d-b.d:a.match-b.match||a.d-b.d)||((/^\d{4}-\d{2}-\d{2}/.test(b.sourceDate||'')?b.sourceDate:'').localeCompare(/^\d{4}-\d{2}-\d{2}/.test(a.sourceDate||'')?a.sourceDate:'')));const out=[];for(const q of all){const k=resultKey(q);if(seen.has(k))continue;seen.add(k);out.push(q)}return {total:out.length,items:out.slice(0,limit)}}
const api={category,key,loose,matches,details,place,coordinate,bearing,distance,direction,total,rank,resultKey};if(typeof window!=='undefined')window.OFFLINE_MAP394=api;if(typeof module!=='undefined'&&module.exports)module.exports=api;
})();


/* Reused from OFFLINE: map-pack-store.js. */
(()=>{
'use strict';
// Independent map-pack storage core. No network access during reads.
// Adapter contract: immutable content-addressed blobs; atomic activation CAS.
const MAX=64*1024*1024, check=(v,m)=>{if(!v)throw Error(m)};
function validate(m){
 check(m?.schemaVersion===1&&typeof m.datasetVersion==='string'&&/^[a-zA-Z0-9_.-]{1,80}$/.test(m.datasetVersion),'invalid dataset version');
 check(m.source&&typeof m.source.attribution==='string'&&m.source.attribution.length&&typeof m.source.license==='string'&&m.source.license.length,'missing attribution');
 check(Array.isArray(m.packs)&&m.packs.length>0&&m.packs.length<=100000,'invalid pack count');
 const seen=new Set();
 for(const p of m.packs){
  check(/^[a-zA-Z0-9_-]{1,100}$/.test(p.id)&&!seen.has(p.id),'invalid or duplicate pack ID');seen.add(p.id);
  check(/^[a-zA-Z0-9][a-zA-Z0-9_.-]{0,150}$/.test(p.file)&&p.file!=='.'&&p.file!=='..','invalid pack path');
  check(/^[a-f0-9]{64}$/.test(p.sha256)&&Number.isSafeInteger(p.bytes)&&p.bytes>0&&p.bytes<=MAX,'invalid pack hash or length');
  const b=p.bounds;check(Array.isArray(b)&&b.length===4&&b.every(Number.isFinite)&&b[0]>=-180&&b[2]<=180&&b[1]>=-90&&b[3]<=90&&b[0]<b[2]&&b[1]<b[3],'invalid pack bounds');
 }
 return JSON.parse(JSON.stringify(m));
}
async function digest(blob){
 const b=await blob.arrayBuffer(),h=await crypto.subtle.digest('SHA-256',b);
 return Array.from(new Uint8Array(h),n=>n.toString(16).padStart(2,'0')).join('');
}
async function valid(blob,p,hash){
 return !!blob&&blob.size===p.bytes&&await hash(blob)===p.sha256
}
function store(adapter,{hash=digest,estimate=async()=>null}={}){
 let busy=false;
 async function install(manifest,{load,signal,onProgress=()=>{},onInspect=()=>{},onVerify=()=>{}}={}){
  check(!busy,'install already running');check(typeof load==='function','missing explicit loader');busy=true;
  const stop=()=>check(!signal?.aborted,'installation cancelled');
  try{
   const m=validate(manifest),previous=await adapter.getActive(),unique=new Map(),missing=[];
   for(const p of m.packs){const old=unique.get(p.sha256);check(!old||old.bytes===p.bytes,'conflicting content length');if(!old)unique.set(p.sha256,p)}
   let pendingBytes=0,reusedBytes=0,inspected=0;for(const p of unique.values()){stop();if(!await valid(await adapter.getBlob(p.sha256),p,hash)){missing.push(p);pendingBytes+=p.bytes}else reusedBytes+=p.bytes;onInspect({inspected:++inspected,total:unique.size,reusedBytes,pendingBytes})}
   check(Number.isSafeInteger(pendingBytes),'size overflow');
   const e=await estimate();if(e&&Number.isFinite(e.quota)&&Number.isFinite(e.usage))check(pendingBytes<=Math.max(0,e.quota-e.usage),'insufficient storage');
   let downloaded=0;
   for(const p of missing){
    stop();const blob=await load(p,signal);stop();check(await valid(blob,p,hash),'pack hash or length mismatch: '+p.id);
    await adapter.putBlob(p.sha256,blob);stop();downloaded+=p.bytes;onProgress({downloaded,total:pendingBytes,id:p.id});
   }
   // Keep old active manifest on cancellation, quota failure or corrupt data.
   let verifiedBytes=0;for(const p of unique.values()){stop();check(await valid(await adapter.getBlob(p.sha256),p,hash),'stored pack failed verification: '+p.id);verifiedBytes+=p.bytes;onVerify({bytes:verifiedBytes,id:p.id})}
   stop();check(await adapter.activate(previous,m),'active dataset changed during installation');
   return {datasetVersion:m.datasetVersion,downloaded,reused:unique.size-missing.length,packs:m.packs.length};
  }finally{busy=false}
 }
 async function audit(){
  const m=await adapter.getActive();if(!m)return {ready:false,missing:[],version:null};
  const manifest=validate(m),missing=[];
  for(const p of manifest.packs){try{if(!await valid(await adapter.getBlob(p.sha256),p,hash))missing.push(p.id)}catch{missing.push(p.id)}}
  return {ready:!missing.length,missing,version:manifest.datasetVersion};
 }
 async function open(id){
  const m=await adapter.getActive();check(m,'no active dataset');const p=validate(m).packs.find(p=>p.id===id);check(p,'pack not in active dataset');
  const blob=await adapter.getBlob(p.sha256);check(blob&&blob.size===p.bytes,'pack missing or wrong length; repair required');
  // Read-only handles are released by callers; audit verifies content hashes.
  return {size:blob.size,slice(start,end){check(Number.isSafeInteger(start)&&Number.isSafeInteger(end)&&start>=0&&start<=end&&end<=blob.size,'range out of bounds');return blob.slice(start,end)}}
 }
 return {install,audit,open};
}
async function idbAdapter(name='offline-map-packs-v1'){
 const db=await new Promise((ok,bad)=>{const r=indexedDB.open(name,1);r.onupgradeneeded=()=>{r.result.createObjectStore('blobs');r.result.createObjectStore('control')};r.onsuccess=()=>ok(r.result);r.onerror=()=>bad(r.error);r.onblocked=()=>bad(Error('database upgrade blocked'))});
 function tx(table,mode,fn){return new Promise((ok,bad)=>{const t=db.transaction(table,mode),r=fn(t.objectStore(table));t.oncomplete=()=>ok(r?.result);t.onabort=t.onerror=()=>bad(t.error||Error('storage transaction failed'))})}
 return {
  getActive:()=>tx('control','readonly',s=>s.get('active')).then(v=>v||null),
  getBlob:k=>tx('blobs','readonly',s=>s.get(k)),
  putBlob:(k,v)=>tx('blobs','readwrite',s=>s.put(v,k)),
  activate:(previous,next)=>new Promise((ok,bad)=>{
   const t=db.transaction(['control','blobs'],'readwrite'),s=t.objectStore('control'),b=t.objectStore('blobs'),r=s.get('active');let success=false;
   r.onsuccess=()=>{
    if(JSON.stringify(r.result||null)!==JSON.stringify(previous))return;
    const keys=[...new Set((next?.packs||[]).map(p=>p.sha256))];let left=keys.length,missing=false;
    const finish=()=>{if(!missing){s.put(next,'active');success=true}};
    if(!left){finish();return}
    for(const k of keys){const q=b.getKey(k);q.onsuccess=()=>{if(q.result===undefined)missing=true;if(--left===0)finish()}}
   };
   t.oncomplete=()=>ok(success);t.onabort=t.onerror=()=>bad(t.error||Error('activation failed'))
  }),
  clearAll:()=>new Promise((ok,bad)=>{const t=db.transaction(['control','blobs'],'readwrite');t.objectStore('control').clear();t.objectStore('blobs').clear();t.oncomplete=()=>ok();t.onabort=t.onerror=()=>bad(t.error||Error('clear failed'))}),
  close:()=>db.close()
 }
}
const api={validate,store,idbAdapter,digest};
if(typeof module!=='undefined'&&module.exports)module.exports=api;
if(typeof window!=='undefined')window.OFFLINE_MAP_PACKS=api;

})();


/* Reused from OFFLINE: map-adaptive-storage.js. */
/* Adaptive lossless storage for the national archive. Existing raw blobs remain valid. */
(()=>{'use strict';
const LIMIT=8*1024*1024,MIN=64*1024,MIN_GAIN=.08,TYPE='application/x-offline-map-gzip-v1';
const check=(v,m)=>{if(!v)throw Error(m)};
function supported(){try{new CompressionStream('gzip');new DecompressionStream('gzip');return true}catch{return false}}
async function transform(blob,stream,max,type){
 const reader=blob.stream().pipeThrough(stream).getReader(),parts=[];let size=0;
 try{for(;;){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>max){await reader.cancel();throw Error('compressed data limit')}parts.push(value)}}
 finally{try{reader.releaseLock()}catch{}}
 return new Blob(parts,{type});
}
async function unpack(blob){
 if(!blob||blob.type!==TYPE)return blob;
 check(blob.size>0&&blob.size<=LIMIT,'invalid compressed chunk');
 return transform(blob,new DecompressionStream('gzip'),LIMIT,'application/octet-stream');
}
async function choose(blob,digest,expected,{canCompress=supported()}={}){
 check(blob&&blob.size>0&&blob.size<=LIMIT,'invalid map chunk');
 if(!canCompress||blob.size<MIN||blob.type===TYPE)return blob;
 try{
  const z=await transform(blob,new CompressionStream('gzip'),blob.size,TYPE);
  if(z.size>blob.size*(1-MIN_GAIN)||blob.size-z.size<MIN)return blob;
  const restored=await unpack(z);
  check(restored.size===blob.size&&await digest(restored)===expected,'lossless compression check failed');
  return z;
 }catch{return blob}
}
function wrap(adapter,packApi,{canCompress=supported()}={}){
 const getBlob=async key=>{
  const b=await adapter.getBlob(key);
  try{return await unpack(b)}catch{return undefined}
 };
 const putBlob=async(key,blob)=>{
  // The original storage layer verifies the hash before/after writes.
  check(await packApi.digest(blob)===key,'map chunk hash mismatch');
  const selected=await choose(blob,packApi.digest,key,{canCompress});
  return adapter.putBlob(key,selected);
 };
 async function stats(){
  const m=await adapter.getActive();if(!m)return null;
  let logical=0,stored=0,compressed=0,missing=0;
  const seen=new Set();
  for(const p of packApi.validate(m).packs){
   if(seen.has(p.sha256))continue;seen.add(p.sha256);logical+=p.bytes;
   const b=await adapter.getBlob(p.sha256);if(!b){missing++;continue}stored+=b.size;if(b.type===TYPE)compressed++;
  }
  return {logical,stored,compressed,missing};
 }
 async function optimize({signal,onProgress=()=>{}}={}){
  const m=await adapter.getActive();check(m,'保存済み地図がありません');
  const unique=[...new Map(packApi.validate(m).packs.map(p=>[p.sha256,p])).values()];
  let done=0,saved=0,changed=0,failed=0;
  for(const p of unique){
   check(!signal?.aborted,'圧縮を中止しました');
   const b=await adapter.getBlob(p.sha256);
   if(!b){failed++}else if(b.type!==TYPE){
    if(b.size!==p.bytes||await packApi.digest(b)!==p.sha256)failed++;
    else{
     const z=await choose(b,packApi.digest,p.sha256,{canCompress});
     check(!signal?.aborted,'圧縮を中止しました');
     if(z!==b){await adapter.putBlob(p.sha256,z);saved+=b.size-z.size;changed++}
    }
   }else{
    try{const raw=await unpack(b);if(raw.size!==p.bytes||await packApi.digest(raw)!==p.sha256)failed++}catch{failed++}
   }
   onProgress({done:++done,total:unique.length,saved,changed,failed});
  }
  return {done,saved,changed,failed};
 }
 return {...adapter,getBlob,putBlob,stats,optimize,compressionSupported:canCompress};
}
const api={TYPE,LIMIT,MIN_GAIN,supported,unpack,choose,wrap};
if(typeof module!=='undefined'&&module.exports)module.exports=api;
if(typeof window!=='undefined')window.OFFLINE_MAP_COMPRESSION=api;
})();


/* Reused from OFFLINE: map-large-archive.js. */
/* Chunked local PMTiles archive. No network calls. */
(()=>{'use strict';
const CHUNK=8*1024*1024,MAX=16*1024*1024*1024,READ=16*1024*1024;
const check=(v,m)=>{if(!v)throw Error(m)};
function sourceInfo(manifest,packApi){
 const m=packApi.validate(manifest),a=m.archive;
 check(a&&Number.isSafeInteger(a.bytes)&&a.bytes>127&&a.bytes<=MAX&&a.chunkSize===CHUNK,'invalid national archive size');
 check(typeof a.name==='string'&&a.name.length<=160&&typeof a.schema==='string','invalid national archive metadata');
 check(m.packs.length===Math.ceil(a.bytes/CHUNK),'invalid archive chunk count');
 for(let i=0;i<m.packs.length;i++){const p=m.packs[i];check(p.id==='part-'+i&&p.bytes===Math.min(CHUNK,a.bytes-i*CHUNK),'invalid archive chunk sequence')}
 return m
}
function virtualBlob(m,adapter,packApi){
 m=sourceInfo(m,packApi);const size=m.archive.bytes,cache=new Map(),pending=new Map();
 async function chunk(i){
  if(cache.has(i)){const b=cache.get(i);cache.delete(i);cache.set(i,b);return b}
  if(pending.has(i))return pending.get(i);
  const p=m.packs[i];check(p,'chunk out of range');
  const q=(async()=>{const blob=await adapter.getBlob(p.sha256);check(blob&&blob.size===p.bytes,'地図データが不足しています');check(await packApi.digest(blob)===p.sha256,'地図データが破損しています');const bytes=new Uint8Array(await blob.arrayBuffer());cache.set(i,bytes);while(cache.size>3)cache.delete(cache.keys().next().value);return bytes})();
  pending.set(i,q);try{return await q}finally{pending.delete(i)}
 }
 return {size,slice(start,end){check(Number.isSafeInteger(start)&&Number.isSafeInteger(end)&&start>=0&&start<=end&&end<=size&&end-start<=READ,'invalid archive read range');return {size:end-start,async arrayBuffer(){const out=new Uint8Array(end-start);let offset=start;while(offset<end){const i=Math.floor(offset/CHUNK),b=await chunk(i),local=offset-i*CHUNK,n=Math.min(b.length-local,end-offset);check(n>0,'chunk read failed');out.set(b.subarray(local,local+n),offset-start);offset+=n}return out.buffer}}},release(){cache.clear()}};
}
async function installFile(file,{adapter,packApi,Archive,estimate,signal,onProgress=()=>{}}){
 check(file&&Number.isSafeInteger(file.size)&&file.size>127&&file.size<=MAX,'PMTilesは16GiB以下にしてください');
 const stop=()=>check(!signal?.aborted,'取り込みを中止しました');stop();
 const archive=await new Archive(file).init();
 const parts=[],bounds=archive.h.bounds;let hashed=0;
 for(let i=0,o=0;o<file.size;i++,o+=CHUNK){stop();const blob=file.slice(o,Math.min(file.size,o+CHUNK));const sha256=await packApi.digest(blob);parts.push({id:'part-'+i,file:'part-'+i+'.bin',bytes:blob.size,sha256,bounds});hashed+=blob.size;onProgress({phase:'hash',loaded:hashed,total:file.size})}
 stop();
 const identity=await packApi.digest(new Blob([parts.map(p=>p.sha256).join('')],{type:'text/plain'}));const name=String(file.name||'日本地図.pmtiles').slice(0,160),manifest={schemaVersion:1,datasetVersion:'archive-'+identity.slice(0,40),source:{attribution:String(archive.metadata.attribution||'OpenStreetMap contributors').slice(0,2000),license:'元ファイルの利用条件を確認'},archive:{bytes:file.size,chunkSize:CHUNK,name,schema:archive.schema},packs:parts};
 sourceInfo(manifest,packApi);
 const store=packApi.store(adapter,{estimate:estimate||(()=>Promise.resolve(null))});
 await store.install(manifest,{signal,load:async p=>{const i=Number(p.id.slice(5));return file.slice(i*CHUNK,i*CHUNK+p.bytes)},onProgress:v=>onProgress({phase:'save',loaded:v.downloaded,total:v.total})});
 return manifest
}
async function open({adapter,packApi,Archive}){
 const manifest=await adapter.getActive();if(!manifest)return null;const m=sourceInfo(manifest,packApi),blob=virtualBlob(m,adapter,packApi),archive=await new Archive(blob).init();
 check(archive.schema===m.archive.schema,'archive schema mismatch');
 return {id:'national-local-'+m.datasetVersion,name:m.archive.name,blob,archive,managed:true,saved:Date.now(),datasetVersion:m.datasetVersion}
}
const api={CHUNK,MAX,sourceInfo,virtualBlob,installFile,open};
if(typeof module!=='undefined'&&module.exports)module.exports=api;
if(typeof window!=='undefined')window.OFFLINE_LARGE_ARCHIVE=api;
})();

/* Local PMTiles v3 / MVT reader. No map requests during drawing. */
(()=>{'use strict';
const Schema=typeof window!=='undefined'?window.OFFLINE_TILE_SCHEMA:require('./map-tile-schema.js');
const M=1024*1024,MAX=256*M,MAXZIP=100*M,PI=Math.PI,WORLD=2*PI*6371008.8,decoder=new TextDecoder(),clamp=(v,a,b)=>Math.max(a,Math.min(v,b));
const fail=s=>{throw Error(s)};const assert=(ok,s)=>{if(!ok)fail(s)};
async function bytes(b,o,n){assert(Number.isSafeInteger(o)&&Number.isSafeInteger(n)&&o>=0&&n>=0&&o+n<=b.size,'地図ファイルが壊れています');return new Uint8Array(await b.slice(o,o+n).arrayBuffer())}
function dv(b){return new DataView(b.buffer,b.byteOffset,b.byteLength)}
function inflate(b,kind,limit){if(kind===1){assert(b.length<=limit,'データが大きすぎます');return b}assert(kind===2||kind===-1,'非対応の圧縮形式');const i=new pako.Inflate({raw:kind===-1,chunkSize:65536});let size=0,chunks=[];i.onData=c=>{size+=c.length;assert(size<=limit,'展開サイズの上限を超えました');chunks.push(c)};i.push(b,true);assert(!i.err&&i.ended,'圧縮データが不正です');const out=new Uint8Array(size);let o=0;for(const c of chunks){out.set(c,o);o+=c.length}return out}
function crc32(b){let c=-1;for(const n of b){c^=n;for(let i=0;i<8;i++)c=(c>>>1)^((c&1)?0xedb88320:0)}return(c^-1)>>>0}
async function unarchive(blob){assert(blob.size<=MAX,'1ファイル256MB以下にしてください');const sig=await bytes(blob,0,Math.min(8,blob.size));if(decoder.decode(sig.slice(0,7))==='PMTiles')return blob;assert(sig[0]===80&&sig[1]===75&&blob.size<=MAXZIP,'PMTiles v3 または100MB以下のZIPを選んでください');const last=await bytes(blob,Math.max(0,blob.size-65557),Math.min(blob.size,65557)),d=dv(last);let e=last.length-22;for(;e>=0;e--)if(d.getUint32(e,true)===0x06054b50&&e+22+d.getUint16(e+20,true)===last.length)break;assert(e>=0,'ZIP末尾が見つかりません');const count=d.getUint16(e+10,true),len=d.getUint32(e+12,true),off=d.getUint32(e+16,true);assert(d.getUint16(e+4,true)===0&&d.getUint16(e+6,true)===0&&count<1000&&len<4*M,'分割ZIP/ZIP64は非対応です');const c=await bytes(blob,off,len),v=dv(c);let p=0,found=null;for(let i=0;i<count;i++){assert(p+46<=c.length&&v.getUint32(p,true)===0x02014b50,'ZIP目次が不正です');const flags=v.getUint16(p+8,true),method=v.getUint16(p+10,true),crc=v.getUint32(p+16,true),compressed=v.getUint32(p+20,true),size=v.getUint32(p+24,true),nl=v.getUint16(p+28,true),el=v.getUint16(p+30,true),cl=v.getUint16(p+32,true),local=v.getUint32(p+42,true);assert(p+46+nl+el+cl<=c.length,'ZIP目次が不正です');const name=decoder.decode(c.slice(p+46,p+46+nl));p+=46+nl+el+cl;if(!/\.pmtiles$/i.test(name))continue;assert(!found,'ZIPにはPMTilesを1つだけ入れてください');assert(!(flags&1)&&(method===0||method===8)&&size<=MAX&&compressed<=MAXZIP,'暗号化または非対応のZIPです');found={method,crc,compressed,size,local}}
assert(found,'ZIPにPMTilesがありません');const h=dv(await bytes(blob,found.local,30));assert(h.getUint32(0,true)===0x04034b50,'ZIPヘッダーが不正です');const start=found.local+30+h.getUint16(26,true)+h.getUint16(28,true),packed=await bytes(blob,start,found.compressed),out=inflate(packed,found.method===0?1:-1,MAX);assert(out.length===found.size&&crc32(out)===found.crc,'ZIPの検査に失敗しました');return new Blob([out])}
class Reader{constructor(b){this.b=b;this.p=0}var(){let x=0,f=1;for(let i=0;i<10;i++){assert(this.p<this.b.length,'途中で切れたデータ');const n=this.b[this.p++];x+=(n&127)*f;if(n<128)return x;f*=128}fail('整数が不正です')}take(n){assert(Number.isSafeInteger(n)&&n>=0&&this.p+n<=this.b.length,'途中で切れたデータ');const v=this.b.subarray(this.p,this.p+n);this.p+=n;return v}block(){return this.take(this.var())}fields(fn){while(this.p<this.b.length){const t=this.var(),wire=t&7,num=Math.floor(t/8);assert(num>0,'protobuf field');let val;if(wire===0)val=this.var();else if(wire===2)val=this.block();else if(wire===1)val=this.take(8);else if(wire===5)val=this.take(4);else fail('protobuf wire');fn(num,wire,val)}}}
function directory(b){const r=new Reader(b),n=r.var();assert(n<=500000,'目次が大きすぎます');let a=[],last=0;for(let i=0;i<n;i++){last+=r.var();assert(Number.isSafeInteger(last),'tile id');a.push({id:last})}for(const e of a)e.run=r.var();for(const e of a){e.len=r.var();assert(e.len>0,'tile length')}let end=0;for(let i=0;i<n;i++){let o=r.var();assert(i||o>0,'tile offset');a[i].off=o?o-1:end;end=a[i].off+a[i].len}assert(r.p===b.length,'directory size');return a}
function tileId(z,x,y){let n=2**z,d=(n*n-1)/3;for(let s=n/2;s>=1;s/=2){const rx=(x&s)?1:0,ry=(y&s)?1:0;d+=s*s*((3*rx)^ry);if(!ry){if(rx){x=s-1-x;y=s-1-y}[x,y]=[y,x]}}return d}
function entry(a,id){let lo=0,hi=a.length-1;while(lo<=hi){const m=(lo+hi)>>1;if(a[m].id<=id)lo=m+1;else hi=m-1}const e=a[hi];return e&&(!e.run||id-e.id<e.run)?e:null}
function value(b){let v='';new Reader(b).fields((n,w,x)=>{if(n===1&&w===2)v=decoder.decode(x);else if(n===2&&w===5)v=dv(x).getFloat32(0,true);else if(n===3&&w===1)v=dv(x).getFloat64(0,true);else if((n===4||n===5)&&w===0)v=x;else if(n===6&&w===0)v=x%2?-(x+1)/2:x/2;else if(n===7&&w===0)v=!!x});return v}
function ints(b){const r=new Reader(b),out=[];while(r.p<b.length){out.push(r.var());assert(out.length<=2000000,'geometry too large')}return out}
function geom(b,type){const r=new Reader(b),paths=[];let x=0,y=0,path=null,count=0;const zz=v=>v%2?-(v+1)/2:v/2;while(r.p<b.length){const c=r.var(),n=Math.floor(c/8),cmd=c&7;assert(n>0&&n<=1000000,'geometry command');if(cmd===7){assert(path&&type===3,'polygon command');if(path.length)path.push(path[0]);continue}assert(cmd===1||cmd===2,'geometry command');for(let i=0;i<n;i++){assert(++count<=500000,'geometry too large');x+=zz(r.var());y+=zz(r.var());assert(Math.abs(x)<1e7&&Math.abs(y)<1e7,'coordinate range');if(cmd===1){path=[];paths.push(path)}assert(path,'geometry path');path.push([x,y]);if(type===1)path=null}}return paths}
function decodeTile(b){const out=[];let total=0;new Reader(b).fields((n,w,x)=>{if(n!==3||w!==2)return;let name='',extent=4096,keys=[],values=[],raw=[];new Reader(x).fields((f,w,v)=>{if(f===1&&w===2)name=decoder.decode(v);if(f===2&&w===2)raw.push(v);if(f===3&&w===2)keys.push(decoder.decode(v));if(f===4&&w===2)values.push(value(v));if(f===5&&w===0)extent=v});assert(extent>=1&&extent<=65536,'extent');for(const f of raw){assert(++total<=60000,'tile feature count');let tags=[],type=0,g=null;new Reader(f).fields((n,w,v)=>{if(n===2&&w===2)tags=ints(v);if(n===3&&w===0)type=v;if(n===4&&w===2)g=v});if(!g||type<1||type>3)continue;const props=Object.create(null);for(let j=0;j+1<tags.length;j+=2){const k=keys[tags[j]];if(k!==undefined)props[k]=values[tags[j+1]]}out.push({layer:name,type,props,paths:geom(g,type),extent})}});return out}
class Archive{constructor(blob){this.blob=blob;this.leaves=new Map()}async init(){const b=await bytes(this.blob,0,127),v=dv(b),u=o=>{const n=v.getUint32(o,true)+4294967296*v.getUint32(o+4,true);assert(Number.isSafeInteger(n),'file offset');return n};assert(decoder.decode(b.slice(0,7))==='PMTiles'&&b[7]===3,'PMTiles v3 が必要です');this.h={ro:u(8),rl:u(16),mo:u(24),ml:u(32),lo:u(40),ll:u(48),to:u(56),tl:u(64),ic:b[97],tc:b[98],type:b[99],min:b[100],max:b[101],bounds:[102,106,110,114].map(o=>v.getInt32(o,true)/1e7),center:[119,123].map(o=>v.getInt32(o,true)/1e7)};const h=this.h;assert(h.type===1&&[1,2].includes(h.ic)&&[1,2].includes(h.tc)&&h.min<=h.max&&h.max<=24,'MVT・gzip/無圧縮のPMTiles v3に対応しています');for(const [o,n] of [[h.ro,h.rl],[h.mo,h.ml],[h.lo,h.ll],[h.to,h.tl]])assert(o+n<=this.blob.size,'file section');assert(h.ro+h.rl<=16384&&h.rl>0&&h.ml<=4*M,'PMTiles header');assert(h.bounds.every(Number.isFinite)&&h.bounds[0]<h.bounds[2]&&h.bounds[1]<h.bounds[3]&&Math.abs(h.bounds[0])<=180&&Math.abs(h.bounds[2])<=180&&Math.abs(h.bounds[1])<=85.052&&Math.abs(h.bounds[3])<=85.052,'地図範囲が不正です');this.root=directory(inflate(await bytes(this.blob,h.ro,h.rl),h.ic,16*M));let metadata={};if(h.ml)metadata=JSON.parse(decoder.decode(inflate(await bytes(this.blob,h.mo,h.ml),h.ic,8*M)));this.metadata=metadata;this.schema=Schema.identify(metadata);return this}
async tile(z,x,y){const h=this.h,id=tileId(z,x,y);let a=this.root;for(let i=0;i<5;i++){const e=entry(a,id);if(!e)return null;if(e.run){assert(e.off+e.len<=h.tl&&e.len<=8*M,'tile bounds');return Schema.normalize(decodeTile(inflate(await bytes(this.blob,h.to+e.off,e.len),h.tc,16*M)),this.schema)}assert(e.off+e.len<=h.ll&&e.len<=8*M,'leaf bounds');const k=e.off+':'+e.len;if(!this.leaves.has(k)){const l=directory(inflate(await bytes(this.blob,h.lo+e.off,e.len),h.ic,16*M));if(this.leaves.size>=24)this.leaves.delete(this.leaves.keys().next().value);this.leaves.set(k,l)}a=this.leaves.get(k)}fail('directory depth')}
}

function tileXY(z,id){
 const n=2**z,base=(n*n-1)/3;let t=id-base,x=0,y=0;
 assert(Number.isSafeInteger(t)&&t>=0&&t<n*n,'invalid tile ID');
 for(let s=1;s<n;s*=2){const rx=1&(Math.floor(t/2)),ry=1&(t^rx);if(!ry){if(rx){x=s-1-x;y=s-1-y}[x,y]=[y,x]}x+=s*rx;y+=s*ry;t=Math.floor(t/4)}
 return [x,y]
}
async function* tileRunsAt(archive,z,fromId=0){
 const h=archive.h,n=2**z,first=(n*n-1)/3,last=first+n*n,start=Math.max(first,fromId);
 assert(Number.isInteger(z)&&z>=h.min&&z<=h.max&&Number.isSafeInteger(fromId)&&fromId>=0,'zoom or resume ID out of range');
 let previous=start;
 async function* walk(entries,depth,limit){
  assert(depth<=4,'directory depth');
  for(let i=0;i<entries.length;i++){
   const e=entries[i],next=Math.min(limit,entries[i+1]?.id??limit);
   if(e.id>=last)break;
   if(e.run){
    const lo=Math.max(e.id,start),end=Math.min(last,e.id+e.run,next);
    if(end<=lo)continue;
    assert(e.off+e.len<=h.tl&&e.len<=8*M&&lo>=previous,'tile bounds or order');previous=end;
    yield {z,start:lo,end,entry:e};
   }else if(next>start){
    assert(e.off+e.len<=h.ll&&e.len<=8*M,'leaf bounds');
    const key=e.off+':'+e.len;let leaf=archive.leaves.get(key);
    if(!leaf){leaf=directory(inflate(await bytes(archive.blob,h.lo+e.off,e.len),h.ic,16*M));if(archive.leaves.size>=24)archive.leaves.delete(archive.leaves.keys().next().value);archive.leaves.set(key,leaf)}
    yield* walk(leaf,depth+1,next)
   }
  }
 }
 yield* walk(archive.root,0,Infinity)
}
async function* tileEntriesAt(archive,z,fromId=0){for await(const t of tileRunsAt(archive,z,fromId))for(let id=t.start;id<t.end;id++)yield {z,id,xy:tileXY(z,id),entry:t.entry}}
async function readEntry(archive,e){const h=archive.h;assert(e.run&&e.off+e.len<=h.tl&&e.len<=8*M,'tile bounds');return Schema.normalize(decodeTile(inflate(await bytes(archive.blob,h.to+e.off,e.len),h.tc,16*M)),archive.schema)}

function merc(p){return [p[0]/360*WORLD,Math.log(Math.tan(PI/4+clamp(p[1],-85.051128,85.051128)*PI/360))*WORLD/(2*PI)]}function inv(p){return [p[0]/WORLD*360,(2*Math.atan(Math.exp(p[1]/WORLD*2*PI))-PI/2)*180/PI]}

const Q=window.OFFLINE_MAP394,$=id=>document.getElementById(id);
let records=[],active=null,cache=new Map(),pending=new Set(),queue=[],running=0,visiblePoints=[],hitPoints394=[],wanted=new Set(),hooks=null;
let layer,canvas,status,enabled=true,loading=false,connections=[],problem='',generation=0;
const say=s=>{problem=s;if(status)status.textContent=s};
const dataDate=rec=>{const m=rec.archive.metadata||{},d=m['planetiler:osm:osmosisreplicationtime']||m['osm:timestamp']||m['osm_timestamp']||m.timestamp||m.data_timestamp;return typeof d==='string'&&/^\d{4}-\d{2}-\d{2}/.test(d)?d.slice(0,10):'不明'};
function activate(rec){if(active===rec)return;active=rec;generation++;cache.clear();queue=[];pending.clear();wanted=new Set();problem='';hooks?.schedule()}
async function openExisting(name,stores){
 if(!window.indexedDB)return null;
 if(indexedDB.databases){try{const list=await indexedDB.databases();if(!list.some(d=>d.name===name))return null}catch{}}
 return new Promise((resolve,reject)=>{const req=indexedDB.open(name);let missing=false;req.onupgradeneeded=()=>{missing=true;req.transaction.abort()};req.onerror=()=>missing?resolve(null):reject(req.error);req.onblocked=()=>reject(Error('保存領域が使用中'));req.onsuccess=()=>{const db=req.result;if(!stores.every(s=>db.objectStoreNames.contains(s))){db.close();resolve(null);return}db.onversionchange=()=>db.close();resolve(db)}});
}
function read(db,store,fn){return new Promise((resolve,reject)=>{const t=db.transaction(store,'readonly'),r=fn(t.objectStore(store));t.oncomplete=()=>resolve(r.result);t.onerror=t.onabort=()=>reject(t.error||Error('保存領域を読み込めません'))})}
const packApi=window.OFFLINE_MAP_PACKS,lib=window.OFFLINE_LARGE_ARCHIVE;
function options(adapter){return {adapter,packApi,Archive}}
async function refresh(){
 if(loading)return;loading=true;const opened=[],next=[];let failed=0;
 try{
  for(const name of ['offline-national-archive-v1','castle-transferred-map-v1']){
   const nat=await openExisting(name,['control','blobs']);
   if(!nat)continue;opened.push(nat);try{const raw={getActive:()=>read(nat,'control',s=>s.get('active')),getBlob:key=>read(nat,'blobs',s=>s.get(key))},adapter=window.OFFLINE_MAP_COMPRESSION.wrap(raw,packApi);const rec=await lib.open(options(adapter));if(rec){rec.id=name+'/'+rec.id;next.push(rec)}}catch{failed++}
  }
  const reg=await openExisting('offline-detail393',['archives']);
  if(reg){opened.push(reg);const saved=await read(reg,'archives',s=>s.getAll(undefined,64));for(const rec of saved||[]){try{if(!rec.blob||!rec.id)continue;next.push({...rec,archive:await new Archive(rec.blob).init()})}catch{failed++}}}
  for(const r of records)r.blob.release?.();for(const c of connections)c.close();connections=opened;
  records=next;generation++;active=null;cache.clear();queue=[];pending.clear();wanted=new Set();problem='';
  status.textContent=records.length?'保存済み地図 '+records.length+'件・再取得なし'+(failed?'（一部読み込み不可）':''):failed?'保存済み地図を読み込めません。元のアプリで修復してください。':'共有地図なし。別アプリの場合はOFFLINEからPMTilesを書き出して読み込んでください。';
  hooks?.schedule();
 }catch(e){for(const c of opened)c.close();say('地図を確認できません：'+e.message)}
 finally{loading=false}
}

/* Verified, bounded-size file transfer between isolated iOS web apps. */
async function importTransfer(files,adapter,signal,onProgress){
 const metaFile=files.find(f=>f.name.endsWith('.json'));
 if(!metaFile){
  if(files.length!==1||!files[0].name.toLowerCase().endsWith('.pmtiles'))throw Error('PMTilesファイル1個、または転送用JSONと全分割ファイルを選択してください');
  return lib.installFile(files[0],{...options(adapter),estimate:()=>navigator.storage?.estimate?.(),signal,onProgress});
 }
 const check=(x,msg)=>{if(!x)throw Error(msg)};
 check(metaFile.size<4*1024*1024,'転送情報が大きすぎます');
 const meta=JSON.parse(await metaFile.text()),m=lib.sourceInfo(meta.manifest,packApi);
 check(meta.format==='offline-map-transfer-v1'&&meta.group===8&&typeof meta.id==='string'&&/^[a-f0-9]{24}$/.test(meta.id),'転送情報が不正です');
 const identity=await packApi.digest(new Blob([m.packs.map(p=>p.sha256).join('')]));
 check(identity.slice(0,24)===meta.id,'地図の転送IDが一致しません');
 const count=Math.ceil(m.packs.length/meta.group);
 check(files.length===count+1,'分割ファイルが不足しているか、余分なファイルがあります');
 const parts=[];
 for(let i=0;i<count;i++){
  const name='offline-map-'+meta.id+'-'+String(i+1).padStart(3,'0')+'.bin';
  const f=files.find(f=>f.name===name);
  const bytes=m.packs.slice(i*meta.group,(i+1)*meta.group).reduce((a,p)=>a+p.bytes,0);
  check(f&&f.size===bytes,'分割ファイル '+(i+1)+' の容量が一致しません');parts.push(f);
 }
 await packApi.store(adapter,{estimate:()=>navigator.storage?.estimate?.()}).install(m,{signal,load:p=>{const i=Number(p.id.slice(5)),o=(i%meta.group)*lib.CHUNK;return parts[Math.floor(i/meta.group)].slice(o,o+p.bytes)},onInspect:v=>onProgress({phase:'hash',loaded:v.inspected,total:v.total}),onProgress:v=>onProgress({phase:'save',loaded:v.downloaded,total:v.total||1}),onVerify:v=>onProgress({phase:'verify',loaded:v.bytes,total:m.archive.bytes})});
 const rec=await lib.open(options(adapter));check(rec&&rec.datasetVersion===m.datasetVersion,'保存済み地図を開けません');rec.blob.release?.();return m;
}

function mount(h){
 hooks={schedule:h.redraw};const ns='http://www.w3.org/2000/svg';layer=document.createElementNS(ns,'foreignObject');layer.setAttribute('pointer-events','none');layer.setAttribute('aria-hidden','true');canvas=document.createElement('canvas');canvas.style.cssText='width:100%;height:100%;display:block;pointer-events:none';layer.append(canvas);layer.setAttribute('visibility','hidden');$('atlas').insertBefore(layer,$('offline-vector-layer')||$('online-tiles'));
 status=document.createElement('span');status.id='coverage393';status.setAttribute('role','status');status.textContent='保存済み地図を確認中…';$('map-footer').insertBefore(status,$('scale'));
 const panel=document.createElement('section');panel.className='v5-settings';
 const title=document.createElement('h3');title.textContent='OFFLINEの地図を再利用';
 const explanation=document.createElement('p');explanation.textContent='同じブラウザの保存済みPMTilesは直接参照します。別々のiPhoneアプリでは保存領域が分かれるため、OFFLINEで書き出した地図をファイルから取り込んでください。通信は発生しません。取り込みには城アプリ側の保存容量が必要です。';
 const toggle=document.createElement('button');toggle.type='button';toggle.textContent='再利用地図：ON';toggle.setAttribute('aria-pressed','true');toggle.onclick=()=>{enabled=!enabled;toggle.textContent='再利用地図：'+(enabled?'ON':'OFF');toggle.setAttribute('aria-pressed',String(enabled));h.redraw()};
 const retry=document.createElement('button');retry.type='button';retry.textContent='保存済み地図を再確認';retry.onclick=refresh;
 const label=document.createElement('label');label.textContent='地図ファイルを取り込む（PMTiles、または転送用JSON＋全分割）';const file=document.createElement('input');file.type='file';file.accept='.pmtiles,.bin,.json';file.multiple=true;label.append(file);
 const msg=document.createElement('p');msg.setAttribute('role','status');const cancel=document.createElement('button');cancel.type='button';cancel.textContent='取り込み中止';cancel.hidden=true;let ac=null;cancel.onclick=()=>ac?.abort();
 file.onchange=async()=>{const files=Array.from(file.files||[]);file.value='';if(!files.length||ac)return;if(!confirm('端末内の地図を城アプリへ保存します。通信はしません。容量が必要です。続けますか？'))return;ac=new AbortController();file.disabled=true;cancel.hidden=false;let adapter;try{adapter=window.OFFLINE_MAP_COMPRESSION.wrap(await packApi.idbAdapter('castle-transferred-map-v1'),packApi);await importTransfer(files,adapter,ac.signal,p=>{msg.textContent=(p.phase==='hash'?'整合性確認':p.phase==='verify'?'保存データ検証':'保存中')+' '+Math.min(100,Math.floor(p.loaded/Math.max(1,p.total)*100))+'%'});msg.textContent='保存完了。通信なしで使用できます。';await refresh()}catch(e){msg.textContent='取り込めません：'+e.message+'。既存の地図は維持します。'}finally{adapter?.close();ac=null;file.disabled=false;cancel.hidden=true}};
 const credit=document.createElement('a');credit.href='https://www.openstreetmap.org/copyright';credit.textContent='© OpenStreetMap contributors / ODbL';credit.target='_blank';credit.rel='noopener noreferrer';panel.append(title,explanation,toggle,retry,label,cancel,msg,credit);document.querySelector('.online-map-settings')?.append(panel);
 $('map-footer').insertBefore(credit.cloneNode(true),$('scale'));document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!ac)refresh()});refresh();
}
function renderShared(v){
 const show=enabled&&v.region==='jp'&&window.CASTLE_ONLINE?.getMode?.()==='offline'&&records.length&&Number.isFinite(v.scale)&&v.scale>0&&v.width>0&&v.height>0;
 if(!show){layer?.setAttribute('visibility','hidden');wanted.clear();return}
 const K=WORLD/360,res=K/v.scale,c=[v.center[0]*K,v.center[1]*K],a=[c[0]-v.width*res/2,c[1]-v.height*res/2],b=[c[0]+v.width*res/2,c[1]+v.height*res/2],cp=inv(c),target=Math.round(Math.log2(WORLD/(256*res)));
 const contains=r=>{const h=r.archive.h.bounds;return cp[0]>=h[0]&&cp[0]<=h[2]&&cp[1]>=h[1]&&cp[1]<=h[3]};
 const covers=r=>{const h=r.archive.h.bounds,lo=merc(h.slice(0,2)),hi=merc(h.slice(2));return a[0]>=lo[0]&&a[1]>=lo[1]&&b[0]<=hi[0]&&b[1]<=hi[1]};
 const ordered=records.filter(contains).sort((x,y)=>Number(covers(y))-Number(covers(x))||Math.abs(Math.min(target,x.archive.h.max)-target)-Math.abs(Math.min(target,y.archive.h.max)-target)||Number(y.managed)-Number(x.managed));
 if(!ordered.length){layer.setAttribute('visibility','hidden');wanted.clear();status.textContent='この範囲の再利用地図は未保存';return}
 activate(ordered[0]);const dpr=Math.min(2,window.devicePixelRatio||1,4096/Math.max(v.width,v.height)),w=Math.max(1,Math.round(v.width*dpr)),h=Math.max(1,Math.round(v.height*dpr));if(canvas.width!==w)canvas.width=w;if(canvas.height!==h)canvas.height=h;
 layer.setAttribute('x','0');layer.setAttribute('y','0');layer.setAttribute('width',String(v.width));layer.setAttribute('height',String(v.height));layer.setAttribute('visibility','visible');
 const ctx=canvas.getContext('2d');ctx.setTransform(w/v.width,0,0,h/v.height,0,0);ctx.clearRect(0,0,v.width,v.height);ctx.lineJoin='round';ctx.lineCap='round';
 draw(ctx,{a,b,res,w:v.width,h:v.height,screen:p=>[(p[0]-a[0])/res,(b[1]-p[1])/res],layers:{roads:true,rail:true,buildings:true,water:true,land:true,boundaries:true,places:true}});if(problem)status.textContent=problem;
}
function requestTile(rec,z,x,y,k){if(cache.has(k)||pending.has(k))return;pending.add(k);queue.push({rec,z,x,y,k});pump()}
function pump(){while(running<3&&queue.length){const t=queue.shift();if(t.rec!==active||!wanted.has(t.k)){pending.delete(t.k);continue}running++;const gen=generation;t.rec.archive.tile(t.z,t.x,t.y).then(v=>{if(t.rec===active&&gen===generation){cache.set(t.k,v);while(cache.size>64)cache.delete(cache.keys().next().value)}}).catch(e=>{if(t.rec===active&&gen===generation){cache.set(t.k,null);say('一部の詳細地図を読み込めません：'+e.message)}}).finally(()=>{running--;if(gen===generation&&t.rec===active)pending.delete(t.k);hooks?.schedule();pump()})}}
const LAYERS=['ocean','land','landuse','landcover','sites','water_polygons','buildings','street_polygons','water_lines','dam_polygons','pier_polygons','dam_lines','pier_lines','boundaries','streets','bridges','ferries','aerialways','street_labels','place_labels','places','water_labels','water_lines_labels','water_polygons_labels','boundary_labels','street_labels_points','streets_polygons_labels','public_transport','pois','addresses'];
const layerCache394=new WeakMap();function groupLayers394(features){let grouped=layerCache394.get(features);if(!grouped){grouped=new Map();for(const f of features){if(!grouped.has(f.layer))grouped.set(f.layer,[]);grouped.get(f.layer).push(f)}layerCache394.set(features,grouped)}return grouped}
function poiGroup395(info,p){const k=info?.kind||'';if(p.shop||['スーパー','コンビニ','商業施設','百貨店','店舗','ドラッグストア'].includes(k))return 'shop';if(['駅','地下鉄入口','停留所','バス停','バスターミナル','空港','フェリー乗り場','索道駅'].includes(k))return 'transport';if(['飲食店','カフェ'].includes(k))return 'food';if(['病院','診療所','歯科','薬局','AED','トイレ','警察','消防署','飲料水'].includes(k))return 'essential';if(['城','遺跡','博物館','美術館','公園','観光施設','展望地点','記念碑','史跡'].includes(k))return 'sight';return 'other'}
function poiFilter395(info,p,mode){return mode==='all'||mode===poiGroup395(info,p)}
function drawPoi395(ctx,x,y,g,res){const spec={shop:['#b86d26','店'],transport:['#2465a0','駅'],food:['#ad553d','食'],essential:['#b64c64','＋'],sight:['#7353a0','観'],other:['#527b59','・']}[g]||['#527b59','・'];const r=res<=3?7:4.5;ctx.save();ctx.beginPath();ctx.arc(x,y,r,0,2*PI);ctx.fillStyle=spec[0];ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=1.3;ctx.stroke();if(res<=3){ctx.font='bold 9px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#fff';ctx.fillText(spec[1],x,y+.5)}ctx.restore()}
function draw(ctx,view){visiblePoints=[];hitPoints394=[];if(!active){if($('coverage393'))$('coverage393').textContent='概略地図 · 詳細地図を保存すると施設名・道路が表示されます';return}const cp=inv([(view.a[0]+view.b[0])/2,(view.a[1]+view.b[1])/2]);const contains=r=>{const b=r.archive.h.bounds;return cp[0]>=b[0]&&cp[0]<=b[2]&&cp[1]>=b[1]&&cp[1]<=b[3]};if(!contains(active)||active.bundled){const next=records.find(r=>r!==active&&(!active.bundled||r.managed||!contains(active))&&contains(r));if(next){activate(next,false);return}}const rec=active,h=rec.archive.h,a=view.a,b=view.b,lo=merc(h.bounds.slice(0,2)),hi=merc(h.bounds.slice(2));if(a[0]>hi[0]||b[0]<lo[0]||a[1]>hi[1]||b[1]<lo[1]){const other=records.find(r=>{if(r===rec)return false;const l=merc(r.archive.h.bounds.slice(0,2)),u=merc(r.archive.h.bounds.slice(2));return !(a[0]>u[0]||b[0]<l[0]||a[1]>u[1]||b[1]<l[1])});if(other){activate(other,false);return}$('coverage393').textContent='この範囲の詳細地図は未保存';wanted=new Set();return}const z=clamp(Math.round(Math.log2(WORLD/(256*view.res))),h.min,h.max),n=2**z,step=WORLD/n,xf=v=>clamp(Math.floor((v+WORLD/2)/step),0,n-1),yf=v=>clamp(Math.floor((WORLD/2-v)/step),0,n-1);let x0=xf(Math.max(a[0],lo[0])),x1=xf(Math.min(b[0],hi[0])),y0=yf(Math.min(b[1],hi[1])),y1=yf(Math.max(a[1],lo[1]));if((x1-x0+1)*(y1-y0+1)>64){$('coverage393').textContent='拡大すると保存済み詳細地図を表示します';return}wanted=new Set();let tiles=[];for(let x=x0;x<=x1;x++)for(let y=y0;y<=y1;y++){const k=rec.id+'/'+z+'/'+x+'/'+y;wanted.add(k);tiles.push({k,x,y})}for(const t of tiles)requestTile(rec,z,t.x,t.y,t.k);
let loaded=0,loading=0,labels=[],width=step/view.res;const layers=view.layers;ctx.save();for(const t of tiles){if(!cache.has(t.k)){loading++;continue}const f=cache.get(t.k);if(!f)continue;loaded++;const xy=view.screen([t.x*step-WORLD/2,WORLD/2-t.y*step]);ctx.save();ctx.beginPath();ctx.rect(xy[0],xy[1],width+.4,width+.4);ctx.clip();const lower=view.screen(lo),upper=view.screen(hi);ctx.beginPath();ctx.rect(lower[0],upper[1],upper[0]-lower[0],lower[1]-upper[1]);ctx.clip();if(!rec.bundled){ctx.fillStyle='#e9eadf';ctx.fillRect(xy[0],xy[1],width+.4,width+.4)}const grouped=groupLayers394(f);for(const layer of LAYERS){for(const q of grouped.get(layer)||[]){const p=q.props,kind=String(p.kind||''),rail=p.rail===true||/^(rail|subway|tram|light_rail|monorail|narrow_gauge|funicular)$/.test(kind);const px=v=>[xy[0]+v[0]/q.extent*width,xy[1]+v[1]/q.extent*width];if(q.type===3){let color=null;if((layer==='ocean'||layer==='water_polygons')&&layers.water)color='#b8d9eb';if(['land','landuse','landcover','sites'].includes(layer)&&layers.land)color=/wood|forest|park|grass|garden|recreation/.test(kind)?'#c4deb5':'#e1e3d0';if(layer==='buildings'&&layers.buildings&&view.res<=5)color='#d8cdc2';if((layer==='dam_polygons'||layer==='pier_polygons')&&layers.water)color='#c5c0af';if(layer==='street_polygons'&&layers.roads)color='#fefbf4';if(!color)continue;ctx.beginPath();for(const path of q.paths){for(let j=0;j<path.length;j++){const [x,y]=px(path[j]);j?ctx.lineTo(x,y):ctx.moveTo(x,y)}ctx.closePath()}ctx.fillStyle=color;ctx.fill('evenodd');if(layer==='buildings'&&view.res<=2.5){ctx.strokeStyle='#b4a79b';ctx.lineWidth=.65;ctx.stroke()}}else if(q.type===2&&!/labels/.test(layer)){let color=null,w=1;if(['streets','bridges'].includes(layer)){if(rail&&layers.rail){color='#697b7b';w=1.6}else if(!rail&&layers.roads){const big=/motorway|trunk|primary|secondary/.test(kind);color=big?(kind==='motorway'?'#edbd71':'#f4d49a'):'#fffdf8';w=big?clamp(18/view.res,2,10):clamp(7/view.res,1,6)}}if(layer==='water_lines'&&layers.water){color='#90c2de';w=2}if(['dam_lines','pier_lines'].includes(layer)&&layers.water){color='#989486';w=2}if(layer==='boundaries'&&layers.boundaries){color='#ae91b7';w=1}if(['ferries','aerialways'].includes(layer)&&layers.rail){color='#778f9f';w=1.3}if(!color)continue;ctx.beginPath();for(const path of q.paths)for(let j=0;j<path.length;j++){const [x,y]=px(path[j]);j?ctx.lineTo(x,y):ctx.moveTo(x,y)}if(['streets','bridges'].includes(layer)&&!rail&&view.res<10){ctx.strokeStyle='#bbb9ae';ctx.lineWidth=w+1.4;ctx.stroke()}ctx.strokeStyle=color;ctx.lineWidth=w;if(rail||p.tunnel)ctx.setLineDash(rail?[6,3]:[4,4]);ctx.stroke();ctx.setLineDash([])}if(!layers.places)continue;const poi=layer==='pois'||layer==='public_transport',address=layer==='addresses';const info=(poi||address)?Q.place(p,address?'住所番号':null,poi):null;if(poi&&!poiFilter395(info,p,$('poiMode395')?.value||'all'))continue;const name=info?.name||String(p['name:ja']||p.name_ja||p.name||p.ref||'').slice(0,100);if(!name)continue;if(!poi&&!address&&!/labels|places/.test(layer))continue;if(address&&view.res>1.5)continue;if(poi&&view.res>12&&layer==='pois')continue;if(!q.paths.length||!q.paths[0].length)continue;const g=q.paths[0][Math.floor(q.paths[0].length/2)],s=px(g);if(s[0]<xy[0]||s[0]>=xy[0]+width||s[1]<xy[1]||s[1]>=xy[1]+width||s[0]<0||s[1]<0||s[0]>view.w||s[1]>view.h)continue;const ll=inv([t.x*step-WORLD/2+g[0]/q.extent*step,WORLD/2-t.y*step-g[1]/q.extent*step]);labels.push({...info,name,p:ll,s,poi,kind:info?.kind||'地名',priority:layer==='public_transport'?0:poi&&p.shop?1:poi?2:3,shop:!!p.shop,group:poi?poiGroup395(info,p):'',source:rec.name,sourceDate:dataDate(rec)})}}ctx.restore()}
ctx.font='12px sans-serif';ctx.textAlign='left';labels.sort((a,b)=>a.priority-b.priority);const used=new Map(),markerCells=new Map();for(const l of labels){const [x,y]=l.s;if(l.poi){visiblePoints.push(l);const mk=Math.floor(x/14)+':'+Math.floor(y/14);if(!markerCells.has(mk)){markerCells.set(mk,l);hitPoints394.push(l);drawPoi395(ctx,x,y,l.group,view.res)}}const tw=Math.min(180,ctx.measureText(l.name).width),box=[x-3,y-15,x+tw+10,y+4];const cells=[];for(let i=Math.floor(box[0]/96);i<=Math.floor(box[2]/96);i++)for(let j=Math.floor(box[1]/32);j<=Math.floor(box[3]/32);j++)cells.push(i+':'+j);if(cells.some(k=>(used.get(k)||[]).some(b=>box[0]<b[2]&&box[2]>b[0]&&box[1]<b[3]&&box[3]>b[1])))continue;for(const k of cells){if(!used.has(k))used.set(k,[]);used.get(k).push(box)}if(l.poi&&l.unnamed&&view.res>2.5)continue;ctx.lineWidth=3;ctx.strokeStyle='#fff';ctx.strokeText(l.name,x+9,y-6,180);ctx.fillStyle='#273d34';ctx.fillText(l.name,x+9,y-6,180)}ctx.restore();$('coverage393').textContent=loaded?rec.name+(rec.bundled?' · 限定収録・通信なし':rec.datasetVersion==='japan-compact-20261206-z13'?' · 全国軽量版・通信なし（最大z13）':' · 保存済み詳細地図（通信なし）')+' · データ時点 '+dataDate(rec)+(loading?' · 表示準備中':'')+(rec.bundled||rec.datasetVersion==='japan-compact-20261206-z13'?' · 一部の施設・地物は未収録':view.res>12?' · 店舗を見るには拡大':' · 地図上の施設 '+visiblePoints.length+'件'):loading?'保存済み詳細地図を展開中…':'この範囲の詳細タイルはありません';}

const original=window.CASTLE_OFFLINE_DETAIL;
window.CASTLE_OFFLINE_DETAIL={...original,init(h){original.init(h);mount(h)},draw(v){renderShared(v);original.draw(v)}};
})();
