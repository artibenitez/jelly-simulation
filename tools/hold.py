"""Hold, lift, let go, then swipe: logs depth and saves h1..h6 and all.png. usage: hold.py OUTDIR"""
import re,sys,pathlib
src=(pathlib.Path(__file__).parent/'capture.py').read_text()
head=src[:src.index("    g.mouse.move(s1['x'],s1['y'])")].replace("sys.argv[1] if len(sys.argv)>1 else 'gpu'","'gpu'").replace("S=sys.argv[2]","S=sys.argv[1]").replace("len(sys.argv)>3","False")
exec(compile(head+'''
    g.evaluate("window.Z=[];(function l(){const s=__jelly();Z.push([Math.round(performance.now()),Math.round(s.z),0]);requestAnimationFrame(l)})();V.length=0")
    k=g.evaluate("(()=>{const s=__jelly(),q=430/(430+s.z);return[s.W/2+(s.x-s.W/2)*q,s.H/2+(s.y-s.H/2)*q]})()")
    g.mouse.move(*k);g.mouse.down();print('holding',J()['holder'])
    grab(g,S+'h1.png');g.wait_for_timeout(500);grab(g,S+'h2.png');g.wait_for_timeout(1300);grab(g,S+'h3.png');g.mouse.move(k[0]-60,k[1]-330,steps=8);g.wait_for_timeout(200);g.mouse.up();g.wait_for_timeout(260);grab(g,S+'h4.png')
    z=g.evaluate('Z');t0=z[0][0];print('depth',[(a-t0,b) for a,b,d in z][::6][:60]);print('buzz',g.evaluate('V'));g.wait_for_timeout(9000);s2=J();print('rest',s2['x'],s2['y'],s2['z'],s2['vy']);g.evaluate("V.length=0");g.wait_for_timeout(3000);print('buzz at rest',g.evaluate('V'))
    k=g.evaluate("(()=>{const s=__jelly(),q=430/(430+s.z);return[s.W/2+(s.x-s.W/2)*q,s.H/2+(s.y-s.H/2)*q]})()")
    g.mouse.move(k[0]-120,k[1]-10);g.mouse.down();g.wait_for_timeout(120);g.mouse.move(k[0]-70,k[1]-6);g.wait_for_timeout(40);g.mouse.move(k[0]+30,k[1]);g.wait_for_timeout(260);grab(g,S+'h5.png');g.mouse.up();g.wait_for_timeout(500);grab(g,S+'h6.png');print('after swipe',J(),g.evaluate('V'),er[:3])
    o=Image.new('RGB',(796*3,1530*2),'#444')
    for i in range(6):o.paste(Image.open(S+f'h{i+1}.png'),((i%3)*796,i//3*1530))
    o.save(S+'all.png')
''','hold','exec'))
