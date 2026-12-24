from PIL import Image
import os,sys
l=[f'q{s}{i}.jpg' for s in 'ABCDEFGHIJ' for i in range(14) if os.path.exists(f'q{s}{i}.jpg')]
c=9;o=Image.new('RGB',(c*220,-(-len(l)//c)*391))
for i,f in enumerate(l):o.paste(Image.open(f).resize((220,391)),(i%c*220,i//c*391))
o.save('s.png')
