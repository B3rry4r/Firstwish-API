import re
# union of the "test:client" command lists on both sides of a package.json conflict; each entry kept whole (env prefixes included)
p='package.json'; s=open(p).read()
m=re.search(r'<<<<<<< [^\n]*\n(.*?)\n=======\n(.*?)\n>>>>>>> [^\n]*\n', s, re.S)
a,b=m.group(1),m.group(2)
cmd=lambda x: re.search(r'"test:client": "([^"]*)"', x).group(1).split(' && ')
ga,gb=cmd(a),cmd(b)
order=ga+[x for x in gb if x not in ga]
line=a[:a.index('"test:client": "')]+'"test:client": "'+' && '.join(order)+'",'
s=s[:m.start()]+line+'\n'+s[m.end():]
assert '<<<<<<<' not in s
open(p,'w').write(s); print('added', [x for x in gb if x not in ga])
