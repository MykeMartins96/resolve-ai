import { createGlobalStyle } from "styled-components";
export default createGlobalStyle<{ $dark: boolean }>`
*{box-sizing:border-box}
body {
  --nav: 236px;
  --blue: #5062ed;
  --bg: ${(p) => (p.$dark ? "#101727" : "#f5f7fc")};
  --paper: ${(p) => (p.$dark ? "#192339" : "white")};
  --ink: ${(p) => (p.$dark ? "#f1f4ff" : "#16213b")};
  --muted: ${(p) => (p.$dark ? "#abbad2" : "#65738b")};
  --line: ${(p) => (p.$dark ? "#303c54" : "#e6eaf2")};
  --link: ${(p) => (p.$dark ? "#afaaff" : "#4656dc")};

  color-scheme: ${(p) => (p.$dark ? "dark" : "normal")};
  background: var(--bg);
  color: var(--ink);
  font: 14px 'Inter Variable', sans-serif;
  letter-spacing: -0.2px;
}
a,button{color:inherit;text-decoration:none;cursor:pointer;transition:.18s}
button, input, textarea,select{font:inherit;color:inherit;border:1px solid var(--line);border-radius:9px;background:var(--paper);padding:11px 14px;max-width:100%}
button,.flex,.row,header,.profile,.logo,aside a,.filters,.key,.period,header form,.recent a{display:flex;align-items:center;gap:10px}
button{font-weight:550;justify-content:center}
button:hover,tr:hover td{background:var(--bg)}
button:disabled{opacity:.55;cursor:default}
svg.lucide{width:20px;height:20px;vertical-align:middle;stroke-width:1.85}
.primary{background:linear-gradient(115deg,#455fe5,#6254ec);box-shadow:0 3px 7px #473ccd25;color:white;padding:12px 18px;border:0}
.primary:hover{background:#394cd2;transform:translateY(-1px)}
aside{position:fixed;inset:0 auto 0 0;background:linear-gradient(165deg,#111e3d,#101a33 60%,#0d162d);width:var(--nav);color:#c6cfe3;padding:0 17px;display:flex;flex-direction:column;overflow:auto;z-index:5}
aside a{padding:14px 16px;margin-bottom:6px;gap:13px;font-weight:500;border-radius:9px;font-size:15px}
aside a:not(.logo):hover{background:#26355b}
aside .active{background:linear-gradient(100deg,#405cec,#6555ed);color:white}
.logo{height:86px;flex:none;font-size:24px;letter-spacing:-1px;font-weight:750;color:white;gap:0;padding-left:10px}
.logo b{color:#9482ff}
i,.profile b{display:grid;place-items:center;border-radius:11px;width:38px;height:38px}
.logo i{background:linear-gradient(130deg,#796cff,#475df0);margin-right:11px}
.logo svg.lucide{width:26px;height:26px}
aside small{font-size:11px;letter-spacing:1.2px;margin:23px 15px 16px;color:#8e9ebb;font-weight:600}
em{font:600 11px 'Inter Variable';margin-left:auto;background:#8261ef44;padding:3px 7px;border-radius:6px;color:#cfc2ff}
.promo{display:block;margin:auto 2px 0;background:linear-gradient(135deg,#283164,#302465);border:1px solid #988aff44;position:relative;overflow:hidden;padding:19px 16px 64px;flex:none;color:white}
.promo>svg:first-child{color:#bbaaff;margin-right:8px}
.promo p{font-size:13px;color:#d2d7f3;line-height:1.55;margin:10px 0}
.promo span{font-size:13px;color:#eeeaff}
.promo>svg:last-child{position:absolute;bottom:-8px;left:0;width:100%}
.demo{font-size:12px;text-align:center;color:#abb9d4;margin:24px 0}
section{margin-left:var(--nav)}
header{background:var(--paper);height:74px;border-bottom:1px solid var(--line);padding:0 3%;gap:20px;color:var(--muted);position:relative;z-index:3}
header button,dialog .row button{border:0;padding:5px}
header form{background:var(--bg);padding:0 14px;border-radius:10px;width:min(380px,45%);margin-right:auto}
header input{border:none;background:none;padding-left:0;width:100%;min-width:0}
.bell{position:relative}
.bell i{position:absolute;top:2px;right:5px;width:8px;height:8px;background:#fa535d;border:1px solid white}
.alerts{position:absolute;right:4%;top:65px;max-height:60vh;overflow:auto;max-width:92%;box-shadow:0 10px 35px #14255122}
.alerts a{display:block;padding:10px}
.profile{padding-left:22px;border-left:1px solid var(--line);color:var(--ink);font-weight:600}
.profile b{background:#e4e6ff;color:#514cce;border-radius:50%}
.profile small{display:block;margin-top:3px}
small{font-size:12px;color:var(--muted);font-weight:450}
main{padding:30px 3%;max-width:1580px;margin:auto;display:grid;grid-template-columns:100%;gap:22px}
.row{justify-content:space-between;flex-wrap:wrap}
h1,h2,p{margin:0}
h1{font-size:29px;letter-spacing:-1px}
h2{font-size:17px;letter-spacing:-.5px;font-weight:670}
p{color:var(--muted);line-height:1.55;margin:6px 0 0}
article,dialog{background:var(--paper);border:1px solid var(--line);border-radius:16px;padding:22px;min-width:0;box-shadow:0 3px 9px #17295a05;color:var(--ink);overflow-wrap:anywhere}
.stats,.charts{display:grid;grid-template-columns:repeat(4,1fr);gap:20px}
.stats article{padding:19px 20px 14px;font-weight:550}
.stats strong,.ring strong{font-size:32px;letter-spacing:-1px;font-weight:700;color:var(--ink)}
.stats .row{margin-top:12px;gap:0;flex-wrap:nowrap}
.charts{grid-template-columns:1.85fr 1fr}
.period{position:relative}
.period svg{position:absolute;left:10px;width:16px;color:var(--muted);pointer-events:none}
.period select{padding:8px 6px 8px 32px;font-size:13px}
.legend{margin:14px 0 20px;font-size:13px}
.recharts-wrapper{font-size:12px}
.recharts-cartesian-axis-tick-value{fill:var(--muted)}
.recharts-default-tooltip{color:#192039;border-radius:10px}
.ring{position:relative;display:grid;place-items:center;margin:10px 0;color:var(--muted)}
.ring>div:last-child{position:absolute;text-align:center;pointer-events:none}
.ring strong{display:block}
.key{margin-top:10px;font-size:13px}
.key b{margin-left:auto}
.key small{width:35px;text-align:right}
.recent{padding:0;overflow:hidden}
.recent>.row{padding:21px 23px}
.recent>.row a,main>a,footer a{color:var(--link);font-weight:600;font-size:13px}
.table{overflow:auto}
table{border-collapse:collapse;width:100%;white-space:nowrap;color:var(--muted);font-size:13px}
td,th{text-align:left;border-top:1px solid var(--line);padding:15px 12px}
td:first-child,th:first-child{padding-left:23px}
th{background:var(--bg);font-weight:550;font-size:12px;padding-block:12px}
tbody tr{cursor:pointer}
td a{font-weight:550;color:var(--ink);display:block;max-width:26vw;text-overflow:ellipsis;overflow:hidden}
.pill{padding:5px 10px;border-radius:20px;font-size:12px;font-weight:550}
.p2,.p3{background:#ffe7ea;color:#c63249}.p3{background:#ba2041;color:white}
.p1,.s0{background:#fff3d8;color:#995800}
.s1{background:#eee9ff;color:#7140ce}
.p0,.s2{background:#dcf8ef;color:#087851}
footer{font-size:12px;color:var(--muted);text-align:center;margin:16px auto;line-height:2}
footer a{margin-left:10px}
dialog{width:min(92%,620px)}
dialog::backdrop,.mask{background:#07143180}
main form,dialog form{display:grid;gap:16px;margin-top:20px}
form label{display:grid;gap:6px;min-width:0}
textarea{width:100%;min-height:110px;resize:vertical;margin-top:8px}
.filters{flex-wrap:wrap;margin:14px 0}
.danger{color:#e04b60}
pre{white-space:pre-wrap;font:inherit;line-height:1.7}
.question{background:var(--bg);padding:15px;border-radius:12px}
article>label{display:block;margin:22px 0}
.mobile,.mask,.toggle aside{display:none}
.toggle section{margin:0}
@media(max-width:1200px){body{--nav:208px}.stats,.charts{gap:12px}.stats article{padding:14px}.stats .flex{font-size:13px}.stats .recharts-wrapper{max-width:55%}.charts{grid-template-columns:1.55fr 1fr}}
@media(max-width:1020px){aside,.desktop{display:none}.toggle aside{display:flex;width:236px}.mobile{display:block}.mask{display:block;position:fixed;inset:0;z-index:4;width:100%;border:none}section{margin:0}}
@media(max-width:780px){.stats{grid-template-columns:repeat(2,1fr)}.charts{grid-template-columns:100%}.profile div,.profile svg{display:none}.profile{padding-left:8px}header{gap:7px;height:62px}header form{width:60%}main{padding:20px 14px;gap:15px}article{padding:16px}h1{font-size:24px}.stats i{width:28px;height:28px;flex:none}.stats .flex{font-size:12px;gap:5px}.stats strong{font-size:25px}.stats article{padding:11px}td a{max-width:50vw}.filters>*{flex:auto}.row p{font-size:13px}}
`;
