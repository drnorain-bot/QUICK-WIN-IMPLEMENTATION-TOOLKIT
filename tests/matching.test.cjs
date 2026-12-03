const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
test('matching screen shows the selected perspectives safely and keeps choice optional', () => {
 const root=path.join(__dirname,'..');
 const screen=fs.readFileSync(path.join(root,'screens/select-quick-win.js'),'utf8');
 const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
 assert.ok(html.includes(screen));
 const data={priority:'Wait',bottlenecks:[{name:'Wait',patientPerspective:'<script>',staffPerspective:'Staff view'}],causes:'Suspected: arrivals',unknown:'No baseline',options:[]};
 const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const context={data,esc,pageHeader:()=>'',f:()=>'',t:()=>'',select:()=>''};vm.createContext(context);vm.runInContext(screen,context);
 let output=context.renderScreen3();assert.ok(output.includes('&lt;script&gt;'));assert.ok(output.includes('Staff view'));assert.ok(output.includes('No baseline'));assert.ok(output.includes('investigate further'));
 data.bottlenecks.push({name:'Wait',patientPerspective:'Different'});output=context.renderScreen3();assert.ok(output.includes('No unique selected bottleneck'));assert.ok(!output.includes('Different'));
});
